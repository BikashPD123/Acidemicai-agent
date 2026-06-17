import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException

from app.database import get_database
from app.models.schemas import SubjectCreate, SubjectResponse

router = APIRouter(prefix="/subjects", tags=["Subjects"])

SUBJECT_COLORS = ["#4ade80", "#60a5fa", "#f472b6", "#facc15", "#a78bfa", "#fb923c", "#34d399", "#f87171"]


@router.get("", response_model=list[SubjectResponse])
async def list_subjects():
    """List all subjects from MongoDB."""
    db = get_database()
    if db is None:
        return []
    cursor = db["subjects"].find({}).sort("created_at", -1)
    subjects = []
    async for sub in cursor:
        if "_id" in sub:
            sub["_id"] = str(sub["_id"])
        subjects.append(SubjectResponse(**sub))
    return subjects


@router.post("", response_model=SubjectResponse)
async def create_subject(data: SubjectCreate):
    """Create a new subject in MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")
    
    existing = await db["subjects"].find_one({"name": data.name})
    if existing:
        if "_id" in existing:
            existing["_id"] = str(existing["_id"])
        return SubjectResponse(**existing)

    subject_id = str(uuid.uuid4())[:8]
    sub_count = await db["subjects"].count_documents({})
    color = SUBJECT_COLORS[sub_count % len(SUBJECT_COLORS)]
    subject = {
        "id": subject_id,
        "name": data.name,
        "description": data.description,
        "document_count": 0,
        "progress": 0,
        "color": color,
        "topics": [],
        "created_at": datetime.now().isoformat(),
    }
    await db["subjects"].insert_one(subject)
    return SubjectResponse(**subject)


@router.put("/{subject_id}", response_model=SubjectResponse)
async def update_subject(subject_id: str, data: SubjectCreate):
    """Update a subject in MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")
        
    subject = await db["subjects"].find_one({"id": subject_id})
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
        
    await db["subjects"].update_one(
        {"id": subject_id},
        {"$set": {"name": data.name, "description": data.description}}
    )
    
    updated = await db["subjects"].find_one({"id": subject_id})
    if "_id" in updated:
        updated["_id"] = str(updated["_id"])
    return SubjectResponse(**updated)


@router.delete("/{subject_id}")
async def delete_subject(subject_id: str):
    """Delete a subject from MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")
        
    result = await db["subjects"].delete_one({"id": subject_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Subject not found")
        
    return {"message": "Subject deleted"}
