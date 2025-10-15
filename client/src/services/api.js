
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
};

// Incidents API
export const incidentAPI = {
  create: (data) => {
    const formData = new FormData();
    
    // Append all form data
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    
    return api.post('/incidents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  getAll: () => api.get('/incidents'),
  getById: (id) => api.get(`/incidents/${id}`),
  update: (id, data) => api.put(`/incidents/${id}`, data),
  delete: (id) => api.delete(`/incidents/${id}`),
  getStats: () => api.get('/incidents/stats'),
};

// AI Analysis API
export const aiAPI = {
  analyzeText: (text) => api.post('/ai/analyze-text', { text }),
  analyzeVoice: (audioData) => {
    const formData = new FormData();
    formData.append('audio', audioData);
    return api.post('/ai/analyze-voice', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  detectThreats: (text) => api.post('/ai/detect-threats', { text }),
};

// Awareness API
export const awarenessAPI = {
  getAll: () => api.get('/awareness'),
  getById: (id) => api.get(`/awareness/${id}`),
  getCategories: () => api.get('/awareness/categories'),
  search: (query) => api.get(`/awareness/search?q=${query}`),
};

// User API
export const userAPI = {
  getIncidents: () => api.get('/user/incidents'),
  getNotifications: () => api.get('/user/notifications'),
  markNotificationRead: (id) => api.put(`/user/notifications/${id}/read`),
  updatePreferences: (preferences) => api.put('/user/preferences', preferences),
};

// Statistics API
export const statsAPI = {
  getTrends: () => api.get('/stats/trends'),
  getRegionalData: () => api.get('/stats/regional'),
  getTypeDistribution: () => api.get('/stats/types'),
};

// Export the main api instance as well
export default api;