import { api } from './api';

export const authService = {
  login: async (email, password, role) => {
    const payload = { email, password, ...(role ? { role: String(role).toLowerCase() } : {}) };
    const { data } = await api.post('/auth/login', payload);
    const accessToken = data?.data?.accessToken;
    if (typeof window !== 'undefined') {
      if (accessToken) {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('uniportal_token', accessToken);
      }
    }
    return data.data;
  },
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    const accessToken = data?.data?.accessToken;
    if (typeof window !== 'undefined' && accessToken) {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('uniportal_token', accessToken);
    }
    return data.data;
  },
  refresh: async () => {
    const { data } = await api.post('/auth/refresh');
    const accessToken = data?.data?.accessToken;
    if (typeof window !== 'undefined') {
      if (accessToken) {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('uniportal_token', accessToken);
      }
    }
    return data.data;
  },
  logout: async () => {
    await api.post('/auth/logout');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('uniportal_token');
    }
  }
};
