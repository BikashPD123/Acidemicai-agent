from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


# ===== Chat =====

class ChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str
    subject: Optional[str] = None


class DocumentSource(BaseModel):
    document_name: str
    page_number: Optional[int] = None
    chunk_text: str


class ChatMessageResponse(BaseModel):
    id: str
    role: str
    content: str
    sources: list[DocumentSource] = []
    timestamp: str


class ChatResponse(BaseModel):
    conversation_id: str
    message: ChatMessageResponse


class ConversationSummary(BaseModel):
    id: str
    title: str
    last_message: str
    timestamp: str
    message_count: int


# ===== Documents =====

class DocumentStatus(str, Enum):
    PROCESSING = "processing"
    READY = "ready"
    ERROR = "error"


class UploadedDocumentResponse(BaseModel):
    id: str
    filename: str
    subject: str
    upload_date: str
    page_count: int
    status: DocumentStatus
    size_bytes: int
    chunk_count: Optional[int] = None


# ===== Subjects =====

class SubjectCreate(BaseModel):
    name: str
    description: str = ""


class SubjectResponse(BaseModel):
    id: str
    name: str
    description: str
    document_count: int = 0
    progress: float = 0
    color: str = "#cfbcff"
    topics: list[str] = []


# ===== Study Planner =====

class PlannerGenerateRequest(BaseModel):
    subjects: list[str]
    exam_date: str
    hours_per_day: float = 3.0


class StudyTaskResponse(BaseModel):
    id: str
    title: str
    subject: str
    due_date: str
    priority: str
    completed: bool
    description: Optional[str] = None
    estimated_hours: Optional[float] = None


class StudyPlanResponse(BaseModel):
    id: str
    title: str
    start_date: str
    end_date: str
    tasks: list[StudyTaskResponse] = []
    progress: float = 0


class TaskUpdateRequest(BaseModel):
    completed: bool


# ===== Exam =====

class ExamGenerateRequest(BaseModel):
    subject: str
    num_questions: int = 5
    difficulty: str = "medium"


class ExamQuestionResponse(BaseModel):
    id: str
    question: str
    options: list[str]
    correct_answer: int
    explanation: str
    difficulty: str
    subject: str


class ExamAnswerRequest(BaseModel):
    session_id: str
    question_id: str
    answer: int


class ExamSessionResponse(BaseModel):
    id: str
    subject: str
    questions: list[ExamQuestionResponse]
    total_questions: int


class ExamResultResponse(BaseModel):
    correct: bool
    correct_answer: int
    explanation: str


# ===== Analytics =====

class WeeklyHours(BaseModel):
    day: str
    hours: float


class SubjectDistribution(BaseModel):
    name: str
    value: int
    color: str


class RecentActivityItem(BaseModel):
    id: str
    action: str
    detail: str
    time: str
    icon: str


class RecommendationItem(BaseModel):
    id: str
    title: str
    desc: str
    type: str
    subject: str


class AnalyticsDashboardResponse(BaseModel):
    study_hours_weekly: list[WeeklyHours]
    subject_distribution: list[SubjectDistribution]
    total_documents: int
    total_study_hours: float
    total_subjects: int
    average_score: float
    documents_trend: float
    hours_trend: float
    score_trend: float
    recent_activity: list[RecentActivityItem] = []
    recommendations: list[RecommendationItem] = []


# ===== Settings =====

class SettingsUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    openai_model: Optional[str] = None
    notifications_enabled: Optional[bool] = None
    auto_generate_quizzes: Optional[bool] = None


class SettingsResponse(BaseModel):
    name: str
    email: str
    openai_model: str
    notifications_enabled: bool
    auto_generate_quizzes: bool
