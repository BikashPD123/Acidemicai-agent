import uuid
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException

from app.database import get_database
from app.models.schemas import (
    PlannerGenerateRequest,
    StudyPlanResponse,
    StudyTaskResponse,
    TaskUpdateRequest,
)
from app.services.ai_service import generate_study_plan

router = APIRouter(prefix="/planner", tags=["Study Planner"])


@router.get("", response_model=list[StudyPlanResponse])
async def list_plans():
    """List all study plans from MongoDB."""
    db = get_database()
    if db is None:
        return []
    cursor = db["plans"].find({}).sort("created_at", -1)
    plans = []
    async for p in cursor:
        if "_id" in p:
            p["_id"] = str(p["_id"])
        plans.append(StudyPlanResponse(**p))
    return plans


@router.post("/generate", response_model=StudyPlanResponse)
async def generate_plan(request: PlannerGenerateRequest):
    """Generate an AI-powered study plan and save to MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")

    plan_id = str(uuid.uuid4())[:12]

    # Try AI generation
    ai_tasks = await generate_study_plan(
        request.subjects, request.exam_date, request.hours_per_day
    )

    tasks = []
    if ai_tasks:
        for i, t in enumerate(ai_tasks):
            tasks.append({
                "id": f"{plan_id}_t{i}",
                "title": t.get("title", f"Study Task {i+1}"),
                "subject": t.get("subject", request.subjects[0] if request.subjects else "General"),
                "due_date": t.get("due_date", request.exam_date),
                "priority": t.get("priority", "medium"),
                "completed": False,
                "description": t.get("description", ""),
                "estimated_hours": t.get("estimated_hours", 2.0),
            })
    else:
        # Fallback: generate simple plan
        days_until_exam = 7
        for i, subject in enumerate(request.subjects):
            due = (datetime.now() + timedelta(days=(i % days_until_exam) + 1)).strftime("%Y-%m-%d")
            tasks.append({
                "id": f"{plan_id}_t{i}",
                "title": f"Study {subject}",
                "subject": subject,
                "due_date": due,
                "priority": "medium",
                "completed": False,
                "estimated_hours": request.hours_per_day,
                "description": f"Prepare for the {subject} exam",
            })

    today = datetime.now().strftime("%Y-%m-%d")
    plan = {
        "id": plan_id,
        "title": f"Study Plan — {', '.join(request.subjects[:3])}",
        "start_date": today,
        "end_date": request.exam_date,
        "tasks": tasks,
        "progress": 0.0,
        "created_at": datetime.now().isoformat(),
    }
    
    await db["plans"].insert_one(plan)

    return StudyPlanResponse(**plan)


@router.patch("/{plan_id}/tasks/{task_id}")
async def update_task(plan_id: str, task_id: str, request: TaskUpdateRequest):
    """Update a task's completion status in MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")

    plan = await db["plans"].find_one({"id": plan_id})
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    tasks = plan.get("tasks", [])
    task_found = False
    for task in tasks:
        if task["id"] == task_id:
            task["completed"] = request.completed
            task_found = True
            break

    if not task_found:
        raise HTTPException(status_code=404, detail="Task not found")

    completed_count = sum(1 for t in tasks if t["completed"])
    progress = (completed_count / len(tasks)) * 100 if tasks else 0.0

    await db["plans"].update_one(
        {"id": plan_id},
        {"$set": {"tasks": tasks, "progress": progress}}
    )

    return {"message": "Task updated", "progress": progress}


@router.delete("/{plan_id}")
async def delete_plan(plan_id: str):
    """Delete a study plan from MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")

    result = await db["plans"].delete_one({"id": plan_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Plan not found")

    return {"message": "Plan deleted"}
