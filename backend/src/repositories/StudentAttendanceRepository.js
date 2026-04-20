const Attendance = require('../models/Attendance');
const Course = require('../models/Course');
const mongoose = require('mongoose');

class StudentAttendanceRepository {
  async getAttendanceSummaryByUserId(userId) {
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
          present: {
            $sum: {
              $cond: [{ $eq: ['$status', 'present'] }, 1, 0]
            }
          },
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
      { $unwind: '$course' },
      {
        $project: {
          _id: 0,
          courseId: '$_id',
          code: '$course.code',
          name: '$course.name',
          courseName: '$course.name',
          present: 1,
          presentCount: '$present',
          total: 1,
          totalClasses: '$total',
          percentage: {
            $cond: [{ $gt: ['$total', 0] }, { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 0] }, 0]
          }
        }
      }
    ]);
  }

  async listActiveCourses(limit = 6) {
    return Course.find({ active: true }).select('code name').limit(limit).lean();
  }
}

module.exports = StudentAttendanceRepository;
