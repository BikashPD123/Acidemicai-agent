import logging
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)

try:
    import chromadb
    from chromadb.config import Settings as ChromaSettings
    HAS_CHROMADB = True
except ImportError:
    HAS_CHROMADB = False
    logger.info("chromadb package not installed. Using pure-Python mock ChromaDB client.")

    # Simple in-memory mock of ChromaDB for environments without compiled C++ binary support
    class MockCollection:
        def __init__(self, name: str):
            self.name = name
            self.docs = {}

        def count(self) -> int:
            return len(self.docs)

        def add(self, ids: list[str], documents: list[str], metadatas: list[dict]):
            for doc_id, doc, meta in zip(ids, documents, metadatas):
                self.docs[doc_id] = {
                    "id": doc_id,
                    "document": doc,
                    "metadata": meta
                }

        def query(self, query_texts: list[str], n_results: int, where: dict = None) -> dict:
            results = {
                "documents": [[]],
                "metadatas": [[]],
                "distances": [[]],
                "ids": [[]]
            }
            query_text = query_texts[0].lower() if query_texts else ""
            
            matched = []
            for doc_id, info in self.docs.items():
                if where:
                    match_filter = True
                    for k, v in where.items():
                        if info["metadata"].get(k) != v:
                            match_filter = False
                            break
                    if not match_filter:
                        continue
                
                doc_text = info["document"].lower()
                query_words = set(query_text.split())
                doc_words = set(doc_text.split())
                overlap = len(query_words.intersection(doc_words))
                score = overlap / max(len(query_words), 1)
                matched.append((score, info))
                
            matched.sort(key=lambda x: x[0], reverse=True)
            
            for score, info in matched[:n_results]:
                results["documents"][0].append(info["document"])
                results["metadatas"][0].append(info["metadata"])
                results["distances"][0].append(1.0 - score)
                results["ids"][0].append(info["id"])
                
            return results

        def delete(self, ids: list[str]):
            for doc_id in ids:
                self.docs.pop(doc_id, None)

        def get(self, where: dict = None) -> dict:
            matched_ids = []
            for doc_id, info in self.docs.items():
                if where:
                    match_filter = True
                    for k, v in where.items():
                        if info["metadata"].get(k) != v:
                            match_filter = False
                            break
                    if not match_filter:
                        continue
                matched_ids.append(doc_id)
            return {"ids": matched_ids}

    class MockClient:
        def __init__(self, *args, **kwargs):
            self.collections = {}

        def get_or_create_collection(self, name: str, metadata: dict = None):
            if name not in self.collections:
                self.collections[name] = MockCollection(name)
            return self.collections[name]

# Global client reference
_client = None
_collection = None


def get_chroma_client():
    """Get or create ChromaDB client."""
    global _client
    if _client is None:
        if HAS_CHROMADB:
            try:
                _client = chromadb.Client()
                logger.info("Initialized local in-memory ChromaDB client")
            except Exception as e:
                logger.warning(f"ChromaDB local initialization failed: {e}. Using mock client.")
                _client = MockClient()
        else:
            _client = MockClient()
    return _client


def get_collection(name: str = "academic_documents"):
    """Get or create the main document collection."""
    global _collection
    if _collection is None:
        client = get_chroma_client()
        _collection = client.get_or_create_collection(
            name=name,
            metadata={"hnsw:space": "cosine"},
        )
        logger.info(f"Using collection '{name}' with {_collection.count()} documents")
    return _collection


def add_documents(
    doc_id: str,
    chunks: list[str],
    filename: str,
    subject: str,
) -> int:
    """Add document chunks to the vector store."""
    collection = get_collection()

    ids = [f"{doc_id}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [
        {
            "document_id": doc_id,
            "filename": filename,
            "subject": subject,
            "chunk_index": i,
        }
        for i in range(len(chunks))
    ]

    # Add in batches of 100
    batch_size = 100
    for start in range(0, len(chunks), batch_size):
        end = min(start + batch_size, len(chunks))
        collection.add(
            ids=ids[start:end],
            documents=chunks[start:end],
            metadatas=metadatas[start:end],
        )

    logger.info(f"Added {len(chunks)} chunks for document '{filename}'")
    return len(chunks)


def search_documents(query: str, n_results: int = 5, subject: Optional[str] = None) -> list[dict]:
    """Search for similar documents in the vector store."""
    collection = get_collection()

    if collection.count() == 0:
        return []

    where_filter = {"subject": subject} if subject else None

    try:
        results = collection.query(
            query_texts=[query],
            n_results=min(n_results, collection.count()),
            where=where_filter,
        )
    except Exception as e:
        logger.warning(f"Search failed: {e}")
        return []

    documents = []
    if results and results["documents"] and results["documents"][0]:
        for i, doc in enumerate(results["documents"][0]):
            metadata = results["metadatas"][0][i] if results["metadatas"] else {}
            distance = results["distances"][0][i] if results["distances"] else 0
            documents.append({
                "content": doc,
                "metadata": metadata,
                "relevance_score": 1 - distance,
            })

    return documents


def delete_document_chunks(doc_id: str):
    """Delete all chunks for a document."""
    collection = get_collection()
    try:
        # Get all chunk IDs for this document
        results = collection.get(
            where={"document_id": doc_id},
        )
        if results and results["ids"]:
            collection.delete(ids=results["ids"])
            logger.info(f"Deleted {len(results['ids'])} chunks for document {doc_id}")
    except Exception as e:
        logger.warning(f"Failed to delete chunks for {doc_id}: {e}")


def get_collection_stats() -> dict:
    """Get collection statistics."""
    collection = get_collection()
    return {
        "total_chunks": collection.count(),
    }
