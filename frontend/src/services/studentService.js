import { api } from './api';

export const studentService = {
  async getDashboard() {
    const { data } = await api.get('/student/dashboard');
    return data.data;
  },

  async getFees() {
    const { data } = await api.get('/student/fees');
    return data.data;
  },

  async getExams() {
    const { data } = await api.get('/student/exams');
    return data.data || [];
  },

  async getAttendance() {
    const { data } = await api.get('/student/attendance');
    return data.data || { overall: 0, courses: [] };
  },

  async getResults() {
    const { data } = await api.get('/student/results');
    return data.data || [];
  },

  async getCourses() {
    const { data } = await api.get('/student/courses');
    if (process.env.NODE_ENV !== 'production') {
      console.log('Response data:', data);
    }
    return data.data || [];
  },

  async getEnrolledCourses() {
    const { data } = await api.get('/student/courses');
    return data.data || [];
  }
};
