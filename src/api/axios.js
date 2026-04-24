import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - inject JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dfa_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401/403
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token expired or invalid
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('dfa_token');
        localStorage.removeItem('dfa_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ========== AUTH API ==========
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.post('/auth/change-password', data),
  requestPasswordReset: (email) => API.post('/auth/request-password-reset', { email }),
};

// ========== EVIDENCE API ==========
export const evidenceAPI = {
  upload: (data) => API.post('/evidence/upload', data),
  getList: (params) => API.get('/evidence/list', { params }),
  getById: (evidenceId) => API.get(`/evidence/${evidenceId}`),
  decrypt: (evidenceId, keys) => API.post(`/evidence/${evidenceId}/decrypt`, { encryptionKeys: keys }),
  verify: (evidenceId) => API.post(`/evidence/${evidenceId}/verify`),
};

// ========== BLOCKCHAIN API ==========
export const blockchainAPI = {
  getStats: () => API.get('/blockchain/stats'),
  verify: () => API.get('/blockchain/verify'),
};

// ========== HEALTH API ==========
export const healthAPI = {
  check: () => API.get('/health'),
};

export default API;
