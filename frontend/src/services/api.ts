import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) => api.post('/auth/register', { name, email, password }),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) => api.post(`/auth/reset-password/${token}`, { password }),
  me: () => api.get('/auth/me'),
  updateMe: (data: any) => api.put('/auth/me', data),
  deleteMe: () => api.delete('/auth/me'),
};

export const habitsApi = {
  list: () => api.get('/habits'),
  create: (data: any) => api.post('/habits', data),
  update: (id: string, data: any) => api.put(`/habits/${id}`, data),
  remove: (id: string) => api.delete(`/habits/${id}`),
  toggle: (id: string, date?: string) => api.post(`/habits/${id}/toggle`, { date }),
  history: (id: string) => api.get(`/habits/${id}/history`),
};

export const studyApi = {
  subjects: () => api.get('/study/subjects'),
  createSubject: (data: any) => api.post('/study/subjects', data),
  addTopic: (id: string, title: string) => api.post(`/study/subjects/${id}/topics`, { title }),
  toggleTopic: (id: string, topicId: string, completed: boolean) => api.put(`/study/subjects/${id}/topics/${topicId}`, { completed }),
  sessions: (from?: string, to?: string) => api.get('/study/sessions', { params: { from, to } }),
  startSession: (subject: string, topic?: string) => api.post('/study/sessions/start', { subject, topic }),
  stopSession: (id: string) => api.post(`/study/sessions/${id}/stop`),
  manualSession: (data: any) => api.post('/study/sessions/manual', data),
  focusSessions: () => api.get('/study/focus'),
  logFocus: (data: any) => api.post('/study/focus', data),
};

export const dataApi = {
  dashboard: () => api.get('/dashboard'),
  analytics: (period: string) => api.get('/analytics', { params: { period } }),
  heatmap: (year: number) => api.get('/heatmap', { params: { year } }),
  timeline: (params: any) => api.get('/timeline', { params }),
  coachChat: (message: string) => api.post('/coach/chat', { message }),
  recommendations: () => api.get('/coach/recommendations'),
  predictions: () => api.get('/coach/predictions'),
  generatePlan: (data: any) => api.post('/planner/generate', data),
  weeklyReport: () => api.get('/reports/weekly'),
  garden: () => api.get('/garden'),
  achievements: () => api.get('/achievements'),
  lifeBalance: () => api.get('/life-balance'),
  notifications: () => api.get('/notifications'),
  goals: () => api.get('/goals'),
  createGoal: (data: any) => api.post('/goals', data),
  updateGoal: (id: string, data: any) => api.put(`/goals/${id}`, data),
  deleteGoal: (id: string) => api.delete(`/goals/${id}`),
  addMilestone: (id: string, title: string) => api.post(`/goals/${id}/milestones`, { title }),
  toggleMilestone: (id: string, mid: string, completed: boolean) => api.put(`/goals/${id}/milestones/${mid}`, { completed }),
  friends: () => api.get('/friends'),
  addFriend: (email: string) => api.post('/friends', { email }),
  challenges: () => api.get('/challenges'),
  createChallenge: (data: any) => api.post('/challenges', data),
  leaderboard: () => api.get('/leaderboard'),
  preferences: () => api.get('/preferences'),
  updatePreferences: (data: any) => api.put('/preferences', data),
  exportData: () => api.get('/export'),
};

export default api;
