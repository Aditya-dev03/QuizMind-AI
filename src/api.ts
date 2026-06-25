import axios from 'axios';

//const BASE_URL = 'http://127.0.0.1:5001/api';
const BASE_URL = 'https://quizmind-ai-backend.onrender.com/api';

// Centralized Axios Instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    console.log(`Request URL: ${config.baseURL || ''}${config.url || ''}`);
    console.log('Payload:', config.data);

    return config;
  },
  (error) => {
    console.error('Axios Request Error:', error);
    return Promise.reject(error);
  }
);

// Response Interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`Response Status: ${response.status}`);
    return response;
  },
  (error) => {
    console.error('Detailed Axios Error:', {
      message: error.message,
      code: error.code,
      response: error.response ? {
        status: error.response.status,
        data: error.response.data,
      } : null,
      request: error.request,
    });
    return Promise.reject(error);
  }
);

export interface QuizGeneratePayload {
  subject: string;
  topics: string;
  numberOfQuestions: number;
  difficulty: string;
  timer: number;
}

export interface QuizSubmitPayload {
  quizId: string;
  answers: Record<string, string>;
  timeSpentSeconds: number;
}

export interface QuizSubmitResult {
  score: number;
  accuracy: number;
  timeSpentSeconds: number;
  strongTopics: string[];
  weakTopics: string[];
  topicPerformance: Array<{ topic: string, correct: number, total: number }>;
  aiFeedback: string;
}

export interface DashboardStats {
  totalAttempted: number;
  averageAccuracy: number;
  currentStreak: number;
  totalTimeSpent: number;
  strongestSubject: string;
  weakestSubject: string;
}

export interface RecentQuiz {
  attemptId: string;
  quizId: string;
  subject: string;
  topics: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  timeSpentSeconds: number;
  createdAt: string;
}

export interface TopicPerformanceSummary {
  topic: string;
  accuracy: number;
  correct: number;
  total: number;
}

export interface PerformanceTrend {
  attemptNum: number;
  accuracy: number;
  date: string;
  subject: string;
}

export interface DashboardData {
  stats: DashboardStats;
  recentQuizzes: RecentQuiz[];
  strongTopics: string[];
  weakTopics: string[];
  performanceTrend: PerformanceTrend[];
  topicsSummary: TopicPerformanceSummary[];
}

export interface QuizHistoryItem {
  attemptId: string;
  quizId: string;
  subject: string;
  topics: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  timeSpentSeconds: number;
  createdAt: string;
  strongTopics: string[];
  weakTopics: string[];
  aiFeedback: string;
  questions: Record<string, unknown>[];
  answers: Record<string, string>;
}

export const generateQuiz = async (payload: QuizGeneratePayload) => {
  const response = await api.post('/quiz/generate', payload);
  return response.data;
};

export const submitQuiz = async (payload: QuizSubmitPayload) => {
  const response = await api.post('/quiz/submit', payload);
  return response.data;
};

export const getDashboardData = async (): Promise<DashboardData> => {
  const response = await api.get('/user/dashboard');
  return response.data.data;
};

export const getHistoryData = async (): Promise<QuizHistoryItem[]> => {
  const response = await api.get('/user/history');
  return response.data.data;
};

// Study Material Interfaces
export interface StudyMaterialMetadata {
  _id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  subject: string;
  createdAt: string;
}

export interface StudyMaterialDetail extends StudyMaterialMetadata {
  extractedText: string;
  topics: string[];
  concepts: Array<{ name: string; importance: string; difficulty: string }>;
  summary: {
    overview: string;
    keyPoints: string[];
    definitions: Array<{ term: string; definition: string }>;
  };
  flashcards: Array<{ question: string; answer: string; tag: string }>;
  insights: {
    examImportance: string;
    repeatedKeywords: string[];
    conceptDifficultyAnalysis: string;
  };
}

export interface MaterialQuizPayload {
  numberOfQuestions: number;
  difficulty: string;
  type: string; // 'mcq' | 'true-false' | 'short'
}

// Study Material Requests
export const uploadStudyMaterial = async (
  file: File,
  subject?: string,
  onUploadProgress?: (progressEvent: unknown) => void
): Promise<StudyMaterialDetail> => {
  const formData = new FormData();
  formData.append('file', file);
  if (subject) {
    formData.append('subject', subject);
  }

  const response = await api.post('/study/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress
  });
  return response.data.data;
};

export const getStudyMaterials = async (): Promise<StudyMaterialMetadata[]> => {
  const response = await api.get('/study/list');
  return response.data.data;
};

export const getStudyMaterialDetail = async (id: string): Promise<StudyMaterialDetail> => {
  const response = await api.get('/study/detail/' + id);
  return response.data.data;
};

export const generateQuizFromMaterial = async (
  id: string,
  payload: MaterialQuizPayload
): Promise<unknown> => {
  const response = await api.post('/study/generate-quiz/' + id, payload);
  return response.data;
};

export const deleteStudyMaterial = async (id: string): Promise<{ success: boolean; message: string }> => {
  const response = await api.delete('/study/' + id);
  return response.data;
};

export const changePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
  const response = await api.put('/user/change-password', { currentPassword, newPassword });
  return response.data;
};

export const forgotPassword = async (email: string): Promise<{ success: boolean; message: string }> => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

export const resetPassword = async (token: string, password: string): Promise<{ success: boolean; message: string }> => {
  const response = await api.post(`/auth/reset-password/${token}`, { password });
  return response.data;
};

// Export the axios instance as default so AuthContext and other modules can import it directly
export default api;






