import { api } from './api';

export const chatService = {
  async sendMessage(message) {
    const { data } = await api.post('/chat', { message });
    return data?.data?.response || 'No response from assistant.';
  }
};
