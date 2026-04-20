import { api } from './api';

export const chatbotService = {
  async sendMessage(message) {
    const { data } = await api.post('/chatbot/message', { message });
    return data.data;
  }
};
