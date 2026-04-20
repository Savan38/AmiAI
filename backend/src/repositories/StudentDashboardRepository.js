const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Fee = require('../models/Fee');
const Notification = require('../models/Notification');
const Marks = require('../models/Marks');
const Result = require('../models/Result');
const mongoose = require('mongoose');

class StudentDashboardRepository {
  async findStudentByUserId(userId) {
    return Student.findOne({ $or: [{ userId }, { user: userId }] }).lean();
  }

  async listEnrolledCourses(studentId) {
    const enrollments = await Enrollment.find({
      $or: [{ student: studentId }, { studentId }]
    }).select('course courseId').lean();
    const courseIds = enrollments.map((item) => item.course || item.courseId).filter(Boolean);
    if (!courseIds.length) return [];
    return Course.find({ _id: { $in: courseIds }, active: true }).select('code name credits schedule room').lean();
  }

  async getAttendanceSummary(userId) {
    if (!mongoose.Types.ObjectId.isValid(String(userId))) {
      return [];
    }

    const userObjectId = new mongoose.Types.ObjectId(String(userId));

    return Attendance.aggregate([
      {
        $match: {
          student: userObjectId
        }
      },
      {
        $group: {
          _id: '$course',
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          total: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: '_id',
          as: 'course'
        }
      },
      { $unwind: { path: '$course', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          courseId: '$_id',
          code: '$course.code',
          name: '$course.name',
          present: 1,
          total: 1,
          percentage: {
            $cond: [{ $gt: ['$total', 0] }, { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 0] }, 0]
          }
        }
      }
    ]);
  }

  async getPendingAssignmentsCount(courseIds) {
    if (!courseIds.length) return 0;
    return Assignment.countDocuments({
      courseId: { $in: courseIds },
      dueDate: { $gte: new Date() },
      status: { $in: ['pending', 'submitted'] }
    });
  }

  async getExamsForCourses(courseIds) {
    if (!courseIds.length) return [];
    return Exam.find({ courseId: { $in: courseIds } }).select('courseId name date room status').sort({ date: 1 }).lean();
  }

  async listFees(studentId, userId) {
    const filters = [];

    if (studentId && mongoose.Types.ObjectId.isValid(String(studentId))) {
      const studentObjectId = new mongoose.Types.ObjectId(String(studentId));
      filters.push({ studentId: studentObjectId });
      filters.push({ student: studentObjectId });
    }

    if (userId && mongoose.Types.ObjectId.isValid(String(userId))) {
      const userObjectId = new mongoose.Types.ObjectId(String(userId));
      filters.push({ studentId: userObjectId });
      filters.push({ student: userObjectId });
    }

    if (!filters.length) return [];
    return Fee.find({ $or: filters }).sort({ dueDate: -1 }).lean();
  }

  async getMarksByStudent(studentId) {
    return Marks.find({ studentId }).select('courseId obtained total').lean();
  }

  async getResultsByStudent(studentId) {
    return Result.find({ $or: [{ student: studentId }, { studentId }] }).select('percentage').lean();
  }

  async listNotificationsForUser(userId, limit = 4) {
    return Notification.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
  }
}

module.exports = StudentDashboardRepository;
