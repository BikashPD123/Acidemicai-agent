import os
import uuid
import logging
import json
from datetime import datetime
from typing import Optional

from app.config import settings
from app.database import get_database
from app.utils.pdf_processor import (
    extract_text_from_pdf,
    extract_text_from_txt,
    extract_text_from_docx,
    extract_text_from_pptx,
    chunk_text,
    generate_doc_id,
    get_content_hash,
    get_file_extension,
    is_supported_file,
)
from app.services.vector_store import add_documents, delete_document_chunks
from app.services.ai_service import get_llm

logger = logging.getLogger(__name__)


async def get_all_documents(subject: Optional[str] = None) -> list[dict]:
    """Get all documents from MongoDB, optionally filtered by subject."""
    db = get_database()
    if db is None:
        return []
    
    query = {}
    if subject and subject != "All":
        query["subject"] = subject
        
    cursor = db["documents"].find(query).sort("created_at", -1)
    docs = []
    async for doc in cursor:
        if "_id" in doc:
            doc["_id"] = str(doc["_id"])
        docs.append(doc)
    return docs


async def get_document(doc_id: str) -> Optional[dict]:
    """Get a document from MongoDB by ID."""
    db = get_database()
    if db is None:
        return None
    doc = await db["documents"].find_one({"id": doc_id})
    if doc:
        if "_id" in doc:
            doc["_id"] = str(doc["_id"])
    return doc


async def process_upload(
    file_path: str,
    filename: str,
    subject: str,
    file_size: int,
) -> dict:
    """Process an uploaded document: extract text, chunk, auto-classify subject, and embed."""
    ext = get_file_extension(filename)

    try:
        # Extract text based on file type
        if ext == ".pdf":
            text, page_count = extract_text_from_pdf(file_path)
        elif ext in [".docx", ".doc"]:
            text, page_count = extract_text_from_docx(file_path)
        elif ext == ".pptx":
            text, page_count = extract_text_from_pptx(file_path)
        elif ext in [".txt", ".md"]:
            text, page_count = extract_text_from_txt(file_path)
        else:
            text, page_count = extract_text_from_txt(file_path)  # Fallback

        if not text.strip():
            raise ValueError("No text could be extracted from the document")

        # Generate ID and chunk
        content_hash = get_content_hash(text)
        doc_id = generate_doc_id(filename, content_hash)
        chunks = chunk_text(text)

        # Auto-detect subject using Gemini
        detected_subject = subject
        try:
            preview = text[:1500]
            llm = get_llm(temperature=0.0)
            classification_prompt = f"""Analyze the following document's filename and preview of its content to determine its academic subject.
Filename: {filename}
Content Preview:
{preview}

Return ONLY a concise academic subject name (e.g. "Database Management Systems", "Computer Architecture", "Organic Chemistry", "Biology", "World History"). Maximum 2-4 words. Do not include any quotes, markdown formatting, punctuation, or conversational text."""
            
            response = await llm.ainvoke(classification_prompt)
            detected_subject = response.content.strip().replace('"', '').replace("'", "")
            if not detected_subject or len(detected_subject) > 50:
                detected_subject = subject
        except Exception as ai_err:
            logger.error(f"Failed to auto-detect subject using AI: {ai_err}")
            detected_subject = subject

        if not detected_subject or detected_subject.lower() in ["uncategorized", "general"]:
            detected_subject = "General Study"

        # Ensure this subject exists in MongoDB
        db = get_database()
        if db is not None:
            subject_coll = db["subjects"]
            existing_sub = await subject_coll.find_one({"name": detected_subject})
            if not existing_sub:
                sub_desc = f"Study material for {detected_subject}"
                sub_topics = []
                try:
                    meta_prompt = f"""For the academic subject "{detected_subject}", generate a brief one-sentence description and a list of 4 key subtopics.
Return ONLY a valid JSON object with keys "description" (string) and "topics" (list of strings).
Example format:
{{"description": "Organic chemistry, thermodynamics and kinetics.", "topics": ["Organic Bonds", "Thermodynamics", "Acid-Base", "Kinetics"]}}"""
                    meta_res = await llm.ainvoke(meta_prompt)
                    meta_clean = meta_res.content.strip()
                    if meta_clean.startswith("```"):
                        meta_clean = meta_clean.split("\n", 1)[1].rsplit("```", 1)[0].strip()
                    meta_data = json.loads(meta_clean)
                    sub_desc = meta_data.get("description", sub_desc)
                    sub_topics = meta_data.get("topics", sub_topics)
                except Exception as meta_err:
                    logger.error(f"Failed to generate metadata for subject {detected_subject}: {meta_err}")

                SUBJECT_COLORS = ["#4ade80", "#60a5fa", "#f472b6", "#facc15", "#a78bfa", "#fb923c", "#34d399", "#f87171"]
                sub_count = await subject_coll.count_documents({})
                color = SUBJECT_COLORS[sub_count % len(SUBJECT_COLORS)]
                
                new_sub = {
                    "id": str(uuid.uuid4())[:8],
                    "name": detected_subject,
                    "description": sub_desc,
                    "document_count": 1,
                    "progress": 0,
                    "color": color,
                    "topics": sub_topics,
                    "created_at": datetime.now().isoformat(),
                }
                await subject_coll.insert_one(new_sub)
            else:
                await subject_coll.update_one(
                    {"name": detected_subject},
                    {"$inc": {"document_count": 1}}
                )

        # Add to vector store
        chunk_count = add_documents(doc_id, chunks, filename, detected_subject)

        # Store metadata in MongoDB
        upload_date_str = datetime.now().strftime("%Y-%m-%d")
        doc_meta = {
            "id": doc_id,
            "filename": filename,
            "subject": detected_subject,
            "upload_date": upload_date_str,
            "page_count": page_count,
            "status": "ready",
            "size_bytes": file_size,
            "chunk_count": chunk_count,
            "created_at": datetime.now().isoformat(),
        }
        
        if db is not None:
            await db["documents"].update_one(
                {"id": doc_id},
                {"$set": doc_meta},
                upsert=True
            )

        logger.info(f"Processed document '{filename}': {page_count} pages, {chunk_count} chunks")
        return doc_meta

    except Exception as e:
        logger.error(f"Document processing failed for '{filename}': {e}")
        doc_id = str(uuid.uuid4())[:16]
        upload_date_str = datetime.now().strftime("%Y-%m-%d")
        doc_meta = {
            "id": doc_id,
            "filename": filename,
            "subject": subject,
            "upload_date": upload_date_str,
            "page_count": 0,
            "status": "error",
            "size_bytes": file_size,
            "created_at": datetime.now().isoformat(),
        }
        db = get_database()
        if db is not None:
            await db["documents"].insert_one(doc_meta)
        return doc_meta


async def delete_document(doc_id: str) -> bool:
    """Delete a document and its chunks."""
    db = get_database()
    if db is None:
        return False
        
    doc = await db["documents"].find_one({"id": doc_id})
    if doc:
        subject_name = doc.get("subject")
        if subject_name:
            await db["subjects"].update_one(
                {"name": subject_name},
                {"$inc": {"document_count": -1}}
            )
            # Delete subjects that have 0 documents
            await db["subjects"].delete_many({"name": subject_name, "document_count": {"$lte": 0}})

        delete_document_chunks(doc_id)
        await db["documents"].delete_one({"id": doc_id})
        return True
    return False


async def search_docs_by_query(query: str) -> list[dict]:
    """Search documents by filename or subject."""
    db = get_database()
    if db is None:
        return []
    
    query_filter = {
        "$or": [
            {"filename": {"$regex": query, "$options": "i"}},
            {"subject": {"$regex": query, "$options": "i"}},
        ]
    }
    cursor = db["documents"].find(query_filter).sort("created_at", -1)
    docs = []
    async for doc in cursor:
        if "_id" in doc:
            doc["_id"] = str(doc["_id"])
        docs.append(doc)
    return docs
