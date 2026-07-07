import { api } from './api';

export const chatbotService = {
  async sendMessage({ message, role, userId, history = [] }) {
    const { data } = await api.post('/ai/chat', {
      message,
      role,
      userId,
      history
    });
    return data.data;
  }
};
