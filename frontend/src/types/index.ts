// ===== API Types =====

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: DocumentSource[];
  timestamp: string;
}

export interface DocumentSource {
  document_name: string;
  page_number?: number;
  chunk_text: string;
}

export interface Conversation {
  id: string;
  title: string;
  last_message: string;
  timestamp: string;
  message_count: number;
}

export interface UploadedDocument {
  id: string;
  filename: string;
  subject: string;
  upload_date: string;
  page_count: number;
  status: 'processing' | 'ready' | 'error';
  size_bytes: number;
  chunk_count?: number;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  document_count: number;
  progress: number;
  color: string;
  topics: string[];
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  due_date: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  description?: string;
  estimated_hours?: number;
}

export interface StudyPlan {
  id: string;
  title: string;
  start_date: string;
  end_date: string;
  tasks: StudyTask[];
  progress: number;
}

export interface ExamQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  subject: string;
}

export interface ExamSession {
  id: string;
  subject: string;
  total_questions: number;
  correct_answers: number;
  score: number;
  timestamp: string;
  questions: ExamQuestion[];
}

export interface AnalyticsData {
  study_hours_weekly: { day: string; hours: number }[];
  subject_distribution: { name: string; value: number; color: string }[];
  exam_scores: { date: string; score: number; subject: string }[];
  total_documents: number;
  total_study_hours: number;
  total_subjects: number;
  average_score: number;
  documents_trend: number;
  hours_trend: number;
  score_trend: number;
}

export interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  type: 'review' | 'reading' | 'practice' | 'quiz';
  subject: string;
  priority: number;
}

export interface ActivityItem {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
  icon: string;
}

export interface UserSettings {
  name: string;
  email: string;
  avatar?: string;
  openai_model: string;
  notifications_enabled: boolean;
  auto_generate_quizzes: boolean;
}
