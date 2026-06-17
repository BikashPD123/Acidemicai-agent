import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===== Chat =====
export const chatApi = {
  sendMessage: (conversation_id: string | null, message: string, subject?: string) =>
    api.post('/chat', { conversation_id, message, subject }),

  getConversations: () => api.get('/chat/conversations'),

  getConversation: (id: string) => api.get(`/chat/conversations/${id}`),

  deleteConversation: (id: string) => api.delete(`/chat/conversations/${id}`),
};

// ===== Documents =====
export const documentsApi = {
  upload: (file: File, subject: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('subject', subject);
    return api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  list: (subject?: string) =>
    api.get('/documents', { params: subject ? { subject } : {} }),

  delete: (id: string) => api.delete(`/documents/${id}`),

  search: (query: string) => api.get('/documents/search', { params: { query } }),
};

// ===== Subjects =====
export const subjectsApi = {
  list: () => api.get('/subjects'),
  create: (name: string, description: string) =>
    api.post('/subjects', { name, description }),
  update: (id: string, data: { name?: string; description?: string }) =>
    api.put(`/subjects/${id}`, data),
  delete: (id: string) => api.delete(`/subjects/${id}`),
};

// ===== Study Planner =====
export const plannerApi = {
  getPlans: () => api.get('/planner'),
  generatePlan: (subjects: string[], exam_date: string, hours_per_day: number) =>
    api.post('/planner/generate', { subjects, exam_date, hours_per_day }),
  updateTask: (plan_id: string, task_id: string, completed: boolean) =>
    api.patch(`/planner/${plan_id}/tasks/${task_id}`, { completed }),
  deletePlan: (id: string) => api.delete(`/planner/${id}`),
};

// ===== Exam Prep =====
export const examApi = {
  generateQuiz: (subject: string, num_questions: number, difficulty: string) =>
    api.post('/exam/generate', { subject, num_questions, difficulty }),
  submitAnswer: (session_id: string, question_id: string, answer: number) =>
    api.post('/exam/answer', { session_id, question_id, answer }),
  getHistory: () => api.get('/exam/history'),
};

// ===== Analytics =====
export const analyticsApi = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getDetailed: () => api.get('/analytics/detailed'),
};

// ===== Settings =====
export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data: Record<string, unknown>) => api.put('/settings', data),
};

export default api;
