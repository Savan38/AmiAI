const StudentDashboardRepository = require('../repositories/StudentDashboardRepository');
const ApiError = require('../utils/ApiError');

const repository = new StudentDashboardRepository();

const getStudentExams = async (user) => {
  const student = await repository.findStudentByUserId(user._id || user.id);
  if (!student) throw new ApiError(404, 'Student profile not found');

  const courses = await repository.listEnrolledCourses(student._id);
  const courseIds = courses.map((course) => course._id);
  const exams = await repository.getExamsForCourses(courseIds);

  const courseMap = new Map(courses.map((course) => [String(course._id), course]));
  return exams.map((exam) => ({
    ...exam,
    courseCode: courseMap.get(String(exam.courseId))?.code || 'N/A'
  }));
};

module.exports = { getStudentExams };
