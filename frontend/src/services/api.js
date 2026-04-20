import axios from 'axios';
import { getRoleFromAccessToken, isAdminLikeRole } from '@/utils/rbac';

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const NORMALIZED_API_URL = String(RAW_API_URL).replace(/\/+$/, '');
const API_BASE_URL = NORMALIZED_API_URL.endsWith('/api')
  ? NORMALIZED_API_URL
  : `${NORMALIZED_API_URL}/api`;

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

if (process.env.NODE_ENV !== 'production') {
  console.log('API URL:', API_BASE_URL);
}

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    const url = String(config.url || '');

    if (url.startsWith('/admin')) {
      const role = getRoleFromAccessToken(token);
      if (!isAdminLikeRole(role)) {
        return Promise.reject(new Error(`Client RBAC guard blocked admin API call for role: ${role || 'unknown'}`));
      }
    }

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (process.env.NODE_ENV !== 'production') {
      console.log('[API] request token present:', Boolean(token), 'url:', config.url);
    }
  }

  return config;
});

let isRefreshing = false;
let pendingQueue = [];

const resolveQueue = (error) => {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve();
  });
  pendingQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {};
    const status = error.response?.status;
    const requestUrl = originalRequest.url || '';

    // Never retry rate-limited requests.
    if (status === 429) {
      return Promise.reject(error);
    }

    const isRefreshRequest = requestUrl.includes('/auth/refresh');
    const isAuthRoute = requestUrl.includes('/auth/');

    if (status === 401 && !originalRequest._retry && !isRefreshRequest) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then(() => api.request(originalRequest));
      }

      isRefreshing = true;

      try {
        const refreshResponse = await api.post('/auth/refresh');
        const nextAccessToken = refreshResponse?.data?.data?.accessToken;
        if (typeof window !== 'undefined' && nextAccessToken) {
          localStorage.setItem('accessToken', nextAccessToken);
          localStorage.setItem('uniportal_token', nextAccessToken);
        }

        if (nextAccessToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`;
        }

        resolveQueue(null);
        return api.request(originalRequest);
      } catch (refreshError) {
        resolveQueue(refreshError);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('uniportal_token');
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Skip auth-route retries to avoid accidental loops.
    if (status === 401 && isAuthRoute) {
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);
