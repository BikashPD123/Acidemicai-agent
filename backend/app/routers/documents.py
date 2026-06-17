import os
import uuid
import aiofiles
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Query
from typing import Optional

from app.config import settings
from app.models.schemas import UploadedDocumentResponse
from app.services.document_service import (
    process_upload,
    get_all_documents,
    delete_document,
    search_docs_by_query,
)
from app.utils.pdf_processor import is_supported_file

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.post("/upload", response_model=UploadedDocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    subject: str = Form(default="Uncategorized"),
):
    """Upload and process a document."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    if not is_supported_file(file.filename):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Supported: PDF, DOCX, TXT, PPTX",
        )

    # Check file size
    content = await file.read()
    if len(content) > settings.max_upload_size_mb * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds {settings.max_upload_size_mb}MB limit",
        )

    # Save file
    os.makedirs(settings.upload_dir, exist_ok=True)
    file_id = str(uuid.uuid4())[:8]
    file_path = os.path.join(settings.upload_dir, f"{file_id}_{file.filename}")

    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    # Process document
    result = await process_upload(file_path, file.filename, subject, len(content))

    return UploadedDocumentResponse(**result)


@router.get("", response_model=list[UploadedDocumentResponse])
async def list_documents(subject: Optional[str] = Query(None)):
    """List all uploaded documents."""
    docs = await get_all_documents(subject)
    return [UploadedDocumentResponse(**d) for d in docs]


@router.delete("/{document_id}")
async def remove_document(document_id: str):
    """Delete a document."""
    if not await delete_document(document_id):
        raise HTTPException(status_code=404, detail="Document not found")
    return {"message": "Document deleted"}


@router.get("/search")
async def search_documents(query: str = Query(...)):
    """Search uploaded documents."""
    results = await search_docs_by_query(query)
    return [UploadedDocumentResponse(**d) for d in results]
