import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

import { showToast } from './toast';

// Add a request interceptor to include the JWT token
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

// Add a response interceptor to handle global errors like Network Issues or 500
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Network Error
      showToast.error('Connection problem. Please check your internet.');
    } else if (error.response.status === 500) {
      // Server Error
      showToast.error('Server is currently unavailable.');
    } else if (error.response.status === 401) {
      // Handle unauthorized across the app
      if (error.response.data?.error === 'Not authorized, token failed' || error.response.data?.error === 'Not authorized, no token') {
         showToast.error('Session expired. Please log in again.');
         localStorage.removeItem('token');
         localStorage.removeItem('user');
         window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
