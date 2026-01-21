import axios from 'axios';
import Cookies from 'js-cookie';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4500/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = Cookies.get('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/admin/login', { email, password });
    return response.data;
  },
  register: async (adminData: { firstname: string; lastname: string; email: string; password: string; role: string }) => {
    const response = await api.post('/auth/admin/register', adminData);
    return response.data;
  },
  forgotPassword: async (email: string, userType: string) => {
    const response = await api.post('/auth/forgot-password', { email, userType });
    return response.data;
  },
  resetPassword: async (email: string, token: string, newPassword: string, userType: string) => {
    const response = await api.post('/auth/reset-password', { email, token, newPassword, userType });
    return response.data;
  },
};

export default api;