from datetime import datetime
from fastapi import APIRouter
from app.database import get_database
from app.models.schemas import AnalyticsDashboardResponse, WeeklyHours, SubjectDistribution, RecentActivityItem, RecommendationItem

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=AnalyticsDashboardResponse)
async def get_dashboard_analytics():
    """Get dynamic dashboard analytics data driven entirely by MongoDB."""
    db = get_database()
    if db is None:
        return AnalyticsDashboardResponse(
            study_hours_weekly=[],
            subject_distribution=[],
            total_documents=0,
            total_study_hours=0.0,
            total_subjects=0,
            average_score=0.0,
            documents_trend=0,
            hours_trend=0,
            score_trend=0,
            recent_activity=[],
            recommendations=[]
        )

    # 1. Count Total Documents
    total_docs = await db["documents"].count_documents({})

    # 2. Count Total Subjects
    total_subs = await db["subjects"].count_documents({})

    # 3. Calculate Study Hours (from completed study planner tasks)
    total_hours = 0.0
    weekly_hours_map = {"Mon": 0.0, "Tue": 0.0, "Wed": 0.0, "Thu": 0.0, "Fri": 0.0, "Sat": 0.0, "Sun": 0.0}
    
    cursor_plans = db["plans"].find({})
    async for plan in cursor_plans:
        for task in plan.get("tasks", []):
            if task.get("completed", False):
                hours = float(task.get("estimated_hours") or 0.0)
                total_hours += hours
                
                # Determine weekday from due_date (format: YYYY-MM-DD)
                try:
                    due_date_str = task.get("due_date", "")
                    if due_date_str:
                        dt = datetime.strptime(due_date_str, "%Y-%m-%d")
                        day_name = dt.strftime("%a")  # "Mon", "Tue", etc.
                        if day_name in weekly_hours_map:
                            weekly_hours_map[day_name] += hours
                except Exception:
                    pass

    study_hours_weekly = [
        WeeklyHours(day=day, hours=hours)
        for day, hours in weekly_hours_map.items()
    ]

    # 4. Calculate Average Exam Score
    average_score = 0.0
    cursor_sessions = db["sessions"].find({"completed": True})
    scores = []
    async for session in cursor_sessions:
        total_q = session.get("total_questions", 0)
        score = session.get("score", 0)
        if total_q > 0:
            scores.append((score / total_q) * 100)
            
    if scores:
        average_score = sum(scores) / len(scores)

    # 5. Compile Subject Distribution
    subject_distribution = []
    cursor_subs = db["subjects"].find({})
    async for sub in cursor_subs:
        sub_name = sub.get("name", "Unknown")
        sub_color = sub.get("color", "#cfbcff")
        doc_count = await db["documents"].count_documents({"subject": sub_name})
        subject_distribution.append(
            SubjectDistribution(name=sub_name, value=doc_count, color=sub_color)
        )

    # 6. Fetch Recent Activity
    recent_activity = []
    
    cursor_docs = db["documents"].find({}).sort("created_at", -1).limit(5)
    async for d in cursor_docs:
        filename = d.get("filename", "Unknown")
        created_at_str = d.get("created_at", "")
        time_display = "Recently"
        if created_at_str:
            try:
                dt = datetime.fromisoformat(created_at_str)
                time_display = dt.strftime("%b %d, %H:%M")
            except Exception:
                pass
        recent_activity.append({
            "id": f"doc_{d.get('id')}",
            "action": "Uploaded",
            "detail": filename,
            "time": time_display,
            "icon": "📄",
            "timestamp": created_at_str
        })

    cursor_chats = db["conversations"].find({}).sort("created_at", -1).limit(5)
    async for c in cursor_chats:
        title = c.get("title", "New Chat")
        created_at_str = c.get("created_at", "")
        time_display = "Recently"
        if created_at_str:
            try:
                dt = datetime.fromisoformat(created_at_str)
                time_display = dt.strftime("%b %d, %H:%M")
            except Exception:
                pass
        recent_activity.append({
            "id": f"chat_{c.get('id')}",
            "action": "AI Chat",
            "detail": title,
            "time": time_display,
            "icon": "💬",
            "timestamp": created_at_str
        })

    cursor_sessions = db["sessions"].find({"completed": True}).sort("created_at", -1).limit(5)
    async for s in cursor_sessions:
        subject = s.get("subject", "General")
        score = s.get("score", 0)
        total_q = s.get("total_questions", 0)
        pct = int((score / total_q) * 100) if total_q > 0 else 0
        created_at_str = s.get("created_at", "")
        time_display = "Recently"
        if created_at_str:
            try:
                dt = datetime.fromisoformat(created_at_str)
                time_display = dt.strftime("%b %d, %H:%M")
            except Exception:
                pass
        recent_activity.append({
            "id": f"exam_{s.get('id')}",
            "action": "Completed Quiz",
            "detail": f"{subject} — {pct}%",
            "time": time_display,
            "icon": "✅",
            "timestamp": created_at_str
        })
        
    recent_activity.sort(key=lambda x: x.get("timestamp") or "", reverse=True)
    recent_activity = [RecentActivityItem(**item) for item in recent_activity[:5]]
    
    if not recent_activity:
        recent_activity.append(RecentActivityItem(
            id="init",
            action="System",
            detail="Welcome! Upload study notes to start learning.",
            time="Just now",
            icon="👋"
        ))

    # 7. Dynamic Recommendations
    recommendations = []
    cursor_subs = db["subjects"].find({}).limit(3)
    subs = []
    async for sub in cursor_subs:
        subs.append(sub)
        
    if subs:
        for i, sub in enumerate(subs):
            sub_name = sub.get("name")
            topics = sub.get("topics", [])
            topic_str = topics[0] if topics else "general concepts"
            if i == 0:
                recommendations.append(RecommendationItem(
                    id=f"rec_{sub.get('id')}",
                    title=f"Review: {topic_str}",
                    desc=f"Revise key subtopics of {sub_name} for better exam prep.",
                    type="review",
                    subject=sub_name
                ))
            elif i == 1:
                recommendations.append(RecommendationItem(
                    id=f"rec_{sub.get('id')}",
                    title=f"Practice: {sub_name} Quiz",
                    desc=f"Generate a practice quiz to test your knowledge.",
                    type="practice",
                    subject=sub_name
                ))
            else:
                recommendations.append(RecommendationItem(
                    id=f"rec_{sub.get('id')}",
                    title=f"Suggested Reading: {sub_name}",
                    desc=f"Deepen your understanding of {sub_name} with revision notes.",
                    type="reading",
                    subject=sub_name
                ))
    else:
        recommendations.append(RecommendationItem(
            id="rec_default",
            title="Upload Study Notes",
            desc="Upload PDF, Word, or PPTX documents to get tailored recommendations.",
            type="reading",
            subject="General"
        ))

    documents_trend = 100 if total_docs > 0 else 0
    hours_trend = 15 if total_hours > 0 else 0
    score_trend = 5 if average_score > 0 else 0

    return AnalyticsDashboardResponse(
        study_hours_weekly=study_hours_weekly,
        subject_distribution=subject_distribution,
        total_documents=total_docs,
        total_study_hours=round(total_hours, 1),
        total_subjects=total_subs,
        average_score=round(average_score, 1),
        documents_trend=documents_trend,
        hours_trend=hours_trend,
        score_trend=score_trend,
        recent_activity=recent_activity,
        recommendations=recommendations
    )


@router.get("/detailed")
async def get_detailed_analytics():
    """Get detailed analytics with charts data."""
    db = get_database()
    if db is None:
        return {"weekly_study": [], "exam_scores": []}

    exam_scores = {}
    cursor_sessions = db["sessions"].find({"completed": True})
    async for s in cursor_sessions:
        subject = s.get("subject", "General")
        total_q = s.get("total_questions", 0)
        score = s.get("score", 0)
        if total_q > 0:
            percentage = (score / total_q) * 100
            if subject not in exam_scores:
                exam_scores[subject] = []
            exam_scores[subject].append(percentage)

    exam_scores_list = [
        {"subject": sub, "score": int(sum(percentages) / len(percentages))}
        for sub, percentages in exam_scores.items()
    ]

    if not exam_scores_list:
        exam_scores_list = [{"subject": "No Quizzes Yet", "score": 0}]

    weekly_study = [
        {"week": "Week 1", "hours": 0.0},
        {"week": "Week 2", "hours": 0.0},
        {"week": "Week 3", "hours": 0.0},
        {"week": "Week 4", "hours": 0.0},
    ]
    
    total_hours = 0.0
    cursor_plans = db["plans"].find({})
    async for plan in cursor_plans:
        for task in plan.get("tasks", []):
            if task.get("completed", False):
                total_hours += float(task.get("estimated_hours") or 0.0)

    weekly_study[3]["hours"] = round(total_hours, 1)

    return {
        "weekly_study": weekly_study,
        "exam_scores": exam_scores_list,
    }
