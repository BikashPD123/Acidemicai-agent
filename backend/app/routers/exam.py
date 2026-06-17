import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException

from app.database import get_database
from app.models.schemas import (
    ExamGenerateRequest,
    ExamSessionResponse,
    ExamQuestionResponse,
    ExamAnswerRequest,
    ExamResultResponse,
)
from app.services.ai_service import generate_quiz_questions
from app.services.vector_store import search_documents

router = APIRouter(prefix="/exam", tags=["Exam Preparation"])


@router.post("/generate", response_model=ExamSessionResponse)
async def generate_exam(request: ExamGenerateRequest):
    """Generate a quiz from uploaded materials and store in MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")

    session_id = str(uuid.uuid4())[:12]

    # Get relevant documents for context
    context_docs = search_documents(request.subject, n_results=5)
    doc_texts = [d["content"] for d in context_docs]

    # Generate questions
    ai_questions = await generate_quiz_questions(
        request.subject, request.num_questions, request.difficulty, doc_texts
    )

    questions = []
    if ai_questions:
        for i, q in enumerate(ai_questions):
            questions.append({
                "id": f"{session_id}_q{i}",
                "question": q.get("question", ""),
                "options": q.get("options", ["A", "B", "C", "D"]),
                "correct_answer": q.get("correct_answer", 0),
                "explanation": q.get("explanation", ""),
                "difficulty": request.difficulty,
                "subject": request.subject,
            })
    else:
        # Fallback sample questions
        questions = [
            {
                "id": f"{session_id}_q0",
                "question": f"Sample question about {request.subject}",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_answer": 0,
                "explanation": "This is a sample question. Upload documents and configure your Gemini API key for AI-generated questions.",
                "difficulty": request.difficulty,
                "subject": request.subject,
            }
        ]

    session = {
        "id": session_id,
        "subject": request.subject,
        "questions": questions,
        "total_questions": len(questions),
        "answers": {},
        "score": 0,
        "created_at": datetime.now().isoformat(),
        "completed": False,
    }
    
    await db["sessions"].insert_one(session)

    return ExamSessionResponse(
        id=session_id,
        subject=request.subject,
        questions=[ExamQuestionResponse(**q) for q in questions],
        total_questions=len(questions),
    )


@router.post("/answer", response_model=ExamResultResponse)
async def submit_answer(request: ExamAnswerRequest):
    """Submit an answer for a quiz question and update MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")

    session = await db["sessions"].find_one({"id": request.session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    question = None
    for q in session["questions"]:
        if q["id"] == request.question_id:
            question = q
            break

    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    correct = request.answer == question["correct_answer"]
    
    answers = session.get("answers", {})
    answers[request.question_id] = request.answer
    
    score_increment = 1 if correct else 0
    completed = len(answers) >= len(session["questions"])
    
    await db["sessions"].update_one(
        {"id": request.session_id},
        {
            "$set": {
                f"answers.{request.question_id}": request.answer,
                "completed": completed
            },
            "$inc": {"score": score_increment}
        }
    )

    return ExamResultResponse(
        correct=correct,
        correct_answer=question["correct_answer"],
        explanation=question["explanation"],
    )


@router.get("/history")
async def get_exam_history():
    """Get past completed exam results from MongoDB."""
    db = get_database()
    if db is None:
        return []
        
    cursor = db["sessions"].find({"completed": True}).sort("created_at", -1)
    history = []
    async for s in cursor:
        history.append({
            "id": s["id"],
            "subject": s["subject"],
            "score": s["score"],
            "total_questions": s["total_questions"],
            "percentage": (s["score"] / s["total_questions"]) * 100 if s["total_questions"] > 0 else 0,
            "date": s["created_at"][:10],
        })
    return history
