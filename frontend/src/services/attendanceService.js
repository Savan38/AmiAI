import { api } from './api';

export const attendanceService = {
  async getStudentAttendance() {
    const { data } = await api.get('/student/attendance');
    return data.data;
  }
};
