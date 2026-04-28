import axios from 'axios';

// In production (Render), set REACT_APP_API_URL to your backend Render URL.
// In local dev, the CRA proxy in package.json handles /api → localhost:8080.
const BASE_URL = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const isAuthEndpoint = err.config?.url?.includes('/auth/');
    const hasToken = !!localStorage.getItem('token');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new CustomEvent('auth:required'));
    }

    if (status === 403 && !hasToken) {
      window.dispatchEvent(new CustomEvent('auth:required'));
    }

    return Promise.reject(err);
  }
);

export default api;
