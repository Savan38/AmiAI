const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

class StudentTimetableRepository {
  async listCoursesByStudentId(studentId, limit = 20) {
    const enrollments = await Enrollment.find({
      $or: [{ student: studentId }, { studentId }]
    }).select('course courseId').lean();
    const courseIds = enrollments.map((item) => item.course || item.courseId).filter(Boolean);
    if (!courseIds.length) return [];

    return Course.find({ _id: { $in: courseIds }, active: true }).select('code schedule room').limit(limit).lean();
  }
}

module.exports = StudentTimetableRepository;
