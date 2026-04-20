import { api } from './api';

export const examService = {
  async getStudentExams() {
    const { data } = await api.get('/student/exams');
    return data.data || [];
  }
};
