import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT (if we have one) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the backend ever says our token is invalid/expired, boot back to login.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('admin');
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(err);
  }
);

export const login = (username, password) =>
  api.post('/auth/login', { username, password }).then((res) => res.data.data);

export const getCrmTypes = () => api.get('/crm-types').then((res) => res.data.data);
export const createCrmType = (payload) => api.post('/crm-types', payload).then((res) => res.data.data);

export const getEndpoints = () => api.get('/endpoints').then((res) => res.data.data);
export const createEndpoint = (payload) => api.post('/endpoints', payload).then((res) => res.data.data);

export const getDevices = () => api.get('/devices').then((res) => res.data.data);
export const createDevice = (payload) => api.post('/devices', payload).then((res) => res.data.data);

export default api;