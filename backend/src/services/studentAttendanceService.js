const StudentAttendanceRepository = require('../repositories/StudentAttendanceRepository');

const repository = new StudentAttendanceRepository();

const calculateOverall = (courses) => {
  const present = courses.reduce((acc, item) => acc + item.present, 0);
  const total = courses.reduce((acc, item) => acc + item.total, 0);
  if (!total) return 0;
  return Math.round((present / total) * 100);
};

const getStudentAttendance = async (user) => {
  const userId = user.id || user._id;
  const courses = await repository.getAttendanceSummaryByUserId(userId);

  return {
    overall: calculateOverall(courses),
    courses
  };
};

module.exports = { getStudentAttendance };
