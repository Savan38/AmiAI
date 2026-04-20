import { api } from './api';

export const timetableService = {
  async getStudentTimetable() {
    const { data } = await api.get('/student/timetable');
    if (process.env.NODE_ENV !== 'production') {
      console.log('Response data:', data);
    }
    return data;
  }
};
