import { api } from './api';

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },

  async getUsers(params = {}) {
    const { data } = await api.get('/admin/users/all', { params });
    return data.data || [];
  },

  async createStudent(payload) {
    const { data } = await api.post('/admin/student', payload);
    return data.data;
  },

  async getStudents() {
    const { data } = await api.get('/admin/students');
    return data.data || [];
  },

  async getPermissionMatrix() {
    const { data } = await api.get('/admin/rbac/matrix');
    return data.data || {};
  },

  async updateUserRolePermissions(userId, payload) {
    const { data } = await api.put(`/admin/users/${userId}/role-permissions`, payload);
    return data.data;
  },

  async getApprovals() {
    const { data } = await api.get('/admin/approvals');
    return data.data || [];
  },

  async decideApproval(id, payload) {
    const { data } = await api.put(`/admin/approvals/${id}`, payload);
    return data.data;
  },

  async getCourses() {
    const { data } = await api.get('/admin/courses');
    if (process.env.NODE_ENV !== 'production') {
      console.log('Response data:', data);
    }
    return data.data || [];
  },

  async createCourse(payload) {
    const { data } = await api.post('/admin/course', payload);
    return data.data;
  },

  async updateCourse(id, payload) {
    const { data } = await api.put(`/admin/course/${id}`, payload);
    return data.data;
  },

  async deleteCourse(id) {
    const { data } = await api.delete(`/admin/course/${id}`);
    return data;
  },

  async enrollStudent(courseId, studentId) {
    const { data } = await api.post(`/admin/course/${courseId}/enroll`, { studentId });
    return data.data;
  },

  async getCourseStudents(courseId) {
    const { data } = await api.get(`/admin/course/${courseId}/students`);
    return data.data || [];
  },

  async getAvailableStudents(courseId) {
    const { data } = await api.get(`/admin/course/${courseId}/available-students`);
    return data.data || [];
  },

  async removeEnrollment(courseId, studentId) {
    const { data } = await api.delete(`/admin/course/${courseId}/enroll/${studentId}`);
    return data;
  },

  async getTimetableSlots() {
    const { data } = await api.get('/admin/timetable');
    return data.data || [];
  },

  async createTimetableSlot(payload) {
    const { data } = await api.post('/admin/timetable', payload);
    return data.data;
  },

  async updateTimetableSlot(id, payload) {
    const { data } = await api.put(`/admin/timetable/${id}`, payload);
    return data.data;
  },

  async deleteTimetableSlot(id) {
    const { data } = await api.delete(`/admin/timetable/${id}`);
    return data;
  },

  async getFees() {
    const { data } = await api.get('/admin/fees');
    return data.data || [];
  },

  async markFeePaid(id) {
    const { data } = await api.put(`/admin/fees/${id}/mark-paid`);
    return data.data;
  },

  async getPlacements() {
    const { data } = await api.get('/admin/placements');
    return data.data || [];
  },

  async createPlacement(payload) {
    const { data } = await api.post('/admin/placement', payload);
    return data.data;
  },

  async updatePlacement(id, payload) {
    const { data } = await api.put(`/admin/placement/${id}`, payload);
    return data.data;
  },

  async deletePlacement(id) {
    const { data } = await api.delete(`/admin/placement/${id}`);
    return data;
  },

  async getScholarships() {
    const { data } = await api.get('/admin/scholarships');
    return data.data || [];
  },

  async reviewScholarship(id, status) {
    const { data } = await api.put(`/admin/scholarship/${id}/review`, { status });
    return data.data;
  },

  async sendNotification(payload) {
    const { data } = await api.post('/admin/notification', payload);
    return data.data || [];
  },

  async getNotifications() {
    const { data } = await api.get('/admin/notifications');
    return data.data || [];
  },

  async getReports(params = {}) {
    const { data } = await api.get('/admin/reports', { params });
    return data.data;
  },

  async downloadReportCsv(params = {}) {
    const response = await api.get('/admin/reports', { params: { ...params, format: 'csv' }, responseType: 'blob' });
    return response.data;
  },

  async getLogs() {
    const { data } = await api.get('/admin/logs');
    return data.data || [];
  },

  async createSystemBackup() {
    const { data } = await api.get('/admin/system/backup');
    return data.data;
  },

  async restoreSystemBackup(payload) {
    const { data } = await api.post('/admin/system/restore', payload);
    return data.data;
  }
};
