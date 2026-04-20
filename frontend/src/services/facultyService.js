import { api } from './api';

export const facultyService = {
  async getDashboard() {
    const { data } = await api.get('/faculty/dashboard');
    return data.data;
  },

  async getCourses() {
    const { data } = await api.get('/faculty/courses');
    if (process.env.NODE_ENV !== 'production') {
      console.log('Response data:', data);
    }
    return data.data || [];
  },

  async search(query) {
    const { data } = await api.get('/faculty/search', { params: { q: query } });
    return data.data;
  },

  async getCourseStudents(courseId) {
    const { data } = await api.get(`/faculty/course/${courseId}/students`);
    return data.data || [];
  },

  async getAvailableStudents(courseId) {
    const { data } = await api.get(`/faculty/students/available/${courseId}`);
    return data.data || [];
  },

  async getStudents() {
    const { data } = await api.get('/faculty/students');
    return data.data || [];
  },

  async addStudent(courseId, payload) {
    const { data } = await api.post(`/faculty/course/${courseId}/add-student`, payload);
    return data.data;
  },

  async removeStudent(courseId, studentId) {
    const { data } = await api.delete(`/faculty/course/${courseId}/remove-student/${studentId}`);
    return data;
  },

  async updateCourseSchedule(courseId, payload) {
    const { data } = await api.put(`/faculty/course/${courseId}/schedule`, payload);
    return data.data;
  },

  async uploadMaterial(payload) {
    const form = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        form.append(key, value);
      }
    });
    const { data } = await api.post('/faculty/material/upload', form);
    return data.data;
  },

  async getMaterials(courseId) {
    const { data } = await api.get(`/faculty/material/${courseId}`);
    return data.data || [];
  },

  async deleteMaterial(id) {
    const { data } = await api.delete(`/faculty/material/${id}`);
    return data;
  },

  async markAttendance(payload) {
    const { data } = await api.post('/faculty/attendance', payload);
    return data;
  },

  async getAttendance(courseId) {
    const endpoint = courseId ? `/faculty/attendance/${courseId}` : '/faculty/attendance';
    const { data } = await api.get(endpoint);
    return data.data || [];
  },

  async getTimetable() {
    const { data } = await api.get('/faculty/timetable');
    return data.data || [];
  },

  async updateTimetableSlot(id, payload) {
    const { data } = await api.put(`/faculty/timetable/${id}`, payload);
    return data.data;
  },

  async createAssignment(payload) {
    const form = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        form.append(key, value);
      }
    });
    const { data } = await api.post('/faculty/assignment/create', form);
    return data.data;
  },

  async getAssignments(courseId) {
    const { data } = await api.get(`/faculty/assignment/${courseId}`);
    return data.data || [];
  },

  async deleteAssignment(id) {
    const { data } = await api.delete(`/faculty/assignment/${id}`);
    return data;
  },

  async addMarks(payload) {
    const { data } = await api.post('/faculty/marks/add', payload);
    return data.data;
  },

  async updateMarks(payload) {
    const { data } = await api.put('/faculty/marks/update', payload);
    return data.data;
  },

  async getMarks(courseId) {
    const { data } = await api.get(`/faculty/marks/${courseId}`);
    return data.data || [];
  },

  async getResults(params = {}) {
    const { data } = await api.get('/faculty/results', { params });
    return data.data || [];
  },

  async createResult(payload) {
    const { data } = await api.post('/faculty/results', payload);
    return data.data;
  },

  async updateResult(id, payload) {
    const { data } = await api.put(`/faculty/results/${id}`, payload);
    return data.data;
  },

  async deleteResult(id) {
    const { data } = await api.delete(`/faculty/results/${id}`);
    return data;
  },

  async createExam(payload) {
    const { data } = await api.post('/faculty/exam/create', payload);
    return data.data;
  },

  async updateExam(payload) {
    const { data } = await api.put('/faculty/exam/update', payload);
    return data.data;
  },

  async deleteExam(examId) {
    const { data } = await api.delete('/faculty/exam/delete', { data: { examId } });
    return data;
  },

  async getExams() {
    const { data } = await api.get('/faculty/exams');
    return data.data || [];
  },

  async sendNotification(payload) {
    const { data } = await api.post('/faculty/notification/send', payload);
    return data.data || [];
  },

  async getNotifications() {
    const { data } = await api.get('/faculty/notifications');
    return data.data || [];
  },

  async getPayroll() {
    const { data } = await api.get('/faculty/payroll/my');
    return data.data || [];
  }
};
