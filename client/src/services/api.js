import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('kymie_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale token if unauthorized
      const url = error.config?.url || '';
      if (!url.includes('/auth/login')) {
        sessionStorage.removeItem('kymie_token');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
