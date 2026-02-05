import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const repoAPI = {
  indexGithub: (repoUrl) => api.post('/repositories/index/github', { repoUrl }),
  indexLocal: (repoPath) => api.post('/repositories/index/local', { repoPath }),
  getRepositories: () => api.get('/repositories'),
};

export const chatAPI = {
  ask: (data) => api.post('/ask', data),
  getHistory: (repoId) => api.get(`/history/${repoId}`),
  getStatus: () => api.get('/status'),
};

export default api;
