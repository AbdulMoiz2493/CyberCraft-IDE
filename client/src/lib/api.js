import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const getMe = () => api.get('/auth/me');
export const updateSettings = (data) => api.put('/auth/settings', data);

// Projects
export const getProjects = () => api.get('/projects');
export const createProject = (data) => api.post('/projects', data);
export const importProject = (formData) => api.post('/projects/import', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const getProject = (id) => api.get(`/projects/${id}`);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const downloadProject = (id) => api.get(`/projects/${id}/download`, { responseType: 'blob' });

// Files
export const getFileTree = (projectId) => api.get(`/files/tree/${projectId}`);
export const readFile = (projectId, filePath) => api.get(`/files/read/${projectId}`, { params: { filePath } });
export const saveFile = (projectId, data) => api.put(`/files/save/${projectId}`, data);
export const createFile = (projectId, data) => api.post(`/files/create/${projectId}`, data);
export const deleteFile = (projectId, filePath) => api.delete(`/files/delete/${projectId}`, { params: { filePath } });
export const renameFile = (projectId, data) => api.put(`/files/rename/${projectId}`, data);

// Terminal
export const executeCommand = (projectId, command) => api.post(`/terminal/execute/${projectId}`, { command });
export const installDependencies = (projectId, data) => api.post(`/terminal/install/${projectId}`, data);

// AI
export const aiChat = (data) => api.post('/ai/chat', data);
export const aiComplete = (data) => api.post('/ai/complete', data);
export const aiExplain = (data) => api.post('/ai/explain', data);

export default api;
