import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile')
};

export const predictionAPI = {
  predict: (symptoms) => api.post('/predictions/predict', { symptoms }),
  getHistory: () => api.get('/predictions/history'),
  getById: (id) => api.get(`/predictions/${id}`),
  getStatistics: () => api.get('/predictions/stats'),
  getAllPredictions: () => api.get('/predictions/all')
};

export default api;
