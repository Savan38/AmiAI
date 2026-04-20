import { api } from './api';

export const notificationService = {
  async getMyNotifications(params = {}) {
    const { data } = await api.get('/notifications', { params });
    return {
      items: data.data || [],
      meta: data.meta || {}
    };
  },

  async markRead(id) {
    const { data } = await api.put(`/notifications/${id}/read`);
    return data.data;
  },

  async updateNotification(id, payload) {
    const { data } = await api.put(`/notifications/${id}`, payload);
    return data.data;
  },

  async removeNotification(id) {
    const { data } = await api.delete(`/notifications/${id}`);
    return data;
  }
};
