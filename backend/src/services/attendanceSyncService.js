const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const ApiError = require('../utils/ApiError');
const { logAudit } = require('../utils/audit');
const { createBulkNotifications } = require('./notificationService');
const mongoose = require('mongoose');
const { Types } = mongoose;

let indexesPrepared = false;

const ensureAttendanceIndexes = async () => {
  if (indexesPrepared) return;
  indexesPrepared = true;

  const indexes = await Attendance.collection.indexes();
  const legacyUnique = indexes.find((index) => (
    index?.unique === true
    && index?.key
    && index.key.studentId === 1
    && index.key.courseId === 1
    && index.key.date === 1
  ));

  if (legacyUnique?.name) {
    try {
      await Attendance.collection.dropIndex(legacyUnique.name);
    } catch (error) {
      const ignorable = error?.codeName === 'IndexNotFound' || /index not found/i.test(String(error?.message || ''));
      if (!ignorable) {
        throw error;
      }
    }
  }
};

const mapMongoWriteError = (error) => {
  if (error?.code === 11000) {
    return new ApiError(409, 'Duplicate attendance exists for this student, course and date');
  }
  return error;
};

const validateFacultyCourse = async ({ actor, courseId }) => {
  const filter = { _id: courseId };
  if (actor.role === 'faculty') {
    filter.facultyId = actor.id;
  }

  const course = await Course.findOne(filter);
  if (!course) {
    throw new ApiError(403, 'Faculty is not assigned to this course');
  }

  return course;
};

const resolveStudentMapping = (profiles, rawId) => {
  const id = String(rawId || '');
  return profiles.find((profile) => (
    String(profile._id) === id
    || String(profile.userId || profile.user || '') === id
  ));
};

const normalizeDateOnlyUTC = (value) => {
  if (!value) return null;

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const local = new Date(`${value}T00:00:00`);
    local.setHours(0, 0, 0, 0);
    return local;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setHours(0, 0, 0, 0);
  return parsed;
};

const markAttendance = async ({ actor, payload, app }) => {
  const { courseId, date, records } = payload;
  if (!courseId || !date || !Array.isArray(records) || records.length === 0) {
    throw new ApiError(400, 'courseId, date and records are required');
  }

  if (!mongoose.Types.ObjectId.isValid(String(courseId))) {
    throw new ApiError(400, 'Invalid courseId');
  }

  await ensureAttendanceIndexes();

  await validateFacultyCourse({ actor, courseId });
  const attendanceDate = normalizeDateOnlyUTC(date);
  if (!attendanceDate) {
    throw new ApiError(400, 'Invalid attendance date');
  }

  const normalizedRecords = records.map((record) => ({
    studentId: String(record.studentId || '').trim(),
    status: record.status === 'absent' ? 'absent' : 'present'
  }));

  if (normalizedRecords.some((record) => !record.studentId)) {
    throw new ApiError(400, 'Each record must include studentId');
  }

  if (normalizedRecords.some((record) => !mongoose.Types.ObjectId.isValid(record.studentId))) {
    throw new ApiError(400, 'One or more studentId values are invalid');
  }

  const uniqueStudentIds = Array.from(new Set(normalizedRecords.map((record) => record.studentId)));
  const students = await Student.find({
    $or: [
      { _id: { $in: uniqueStudentIds } },
      { userId: { $in: uniqueStudentIds } },
      { user: { $in: uniqueStudentIds } }
    ]
  }).select('_id userId user').lean();

  const mapped = normalizedRecords.map((record) => {
    const profile = resolveStudentMapping(students, record.studentId);
    if (!profile) return null;

    return {
      profileId: String(profile._id),
      userId: String(profile.userId || profile.user || ''),
      status: record.status
    };
  });

  if (mapped.some((item) => !item || !item.userId)) {
    throw new ApiError(400, 'One or more students are invalid');
  }

  mapped.forEach((record) => {
    // Debug trace to verify save identity matches student fetch identity.
    console.log('Saving for student:', record.userId, 'status:', record.status);
  });

  const uniqueProfileIds = Array.from(new Set(mapped.map((item) => item.profileId)));

  const enrollments = await Enrollment.find({
    $or: [
      { course: courseId, student: { $in: uniqueProfileIds } },
      { courseId, studentId: { $in: uniqueProfileIds } }
    ]
  }).select('student studentId').lean();

  const enrolledSet = new Set(
    enrollments
      .map((row) => String(row.student || row.studentId || ''))
      .filter(Boolean)
  );

  const notEnrolled = uniqueProfileIds.filter((studentId) => !enrolledSet.has(String(studentId)));
  if (notEnrolled.length) {
    throw new ApiError(400, 'One or more students are not enrolled in this course');
  }

  try {
    for (const record of mapped) {
      // eslint-disable-next-line no-await-in-loop
      await Attendance.findOneAndUpdate(
        {
          date: attendanceDate,
          course: new Types.ObjectId(courseId),
          student: new Types.ObjectId(record.userId)
        },
        {
          $set: {
            student: new Types.ObjectId(record.userId),
            course: new Types.ObjectId(courseId),
            faculty: actor.id,
            status: record.status,
            markedBy: actor.id
          }
        },
        { upsert: true, new: true }
      );
    }
  } catch (error) {
    throw mapMongoWriteError(error);
  }

  const userIds = Array.from(new Set(mapped.map((record) => record.userId)));

  await createBulkNotifications(app, userIds, 'Attendance marked for your course.', {
    title: 'Attendance Marked',
    type: 'attendance'
  });

  await logAudit({
    userId: actor.id,
    role: actor.role,
    action: 'mark_attendance',
    module: 'attendance',
    metadata: { courseId: String(courseId), count: records.length }
  });

  return { marked: records.length };
};

const getMyAttendance = async ({ actor }) => {
  // Debug trace to verify fetch identity matches save identity.
  console.log('Fetching for user:', actor.id);

  const rows = await Attendance.find({ student: actor.id })
    .populate('course', 'code name')
    .sort({ date: -1 });

  const summaryByCourse = rows.reduce((acc, row) => {
    const courseRef = row.course;
    const key = String(courseRef?._id || courseRef);
    if (!acc[key]) {
      acc[key] = {
        courseId: courseRef?._id || courseRef,
        code: courseRef?.code || 'N/A',
        name: courseRef?.name || 'Course',
        present: 0,
        total: 0
      };
    }

    acc[key].total += 1;
    if (row.status === 'present') acc[key].present += 1;
    return acc;
  }, {});

  const summary = Object.values(summaryByCourse).map((item) => ({
    ...item,
    percentage: item.total ? Math.round((item.present / item.total) * 100) : 0
  }));

  return {
    summary,
    records: rows
  };
};

const getCourseAttendance = async ({ actor, courseId }) => {
  await validateFacultyCourse({ actor, courseId });
  const rows = await Attendance.find({
    course: courseId
  })
    .populate('student', 'name email')
    .populate('course', 'code name')
    .sort({ date: -1 });

  const grouped = rows.reduce((acc, row) => {
    const normalized = normalizeDateOnlyUTC(row.date);
    const dateKey = normalized ? normalized.toISOString().slice(0, 10) : new Date(row.date).toISOString().slice(0, 10);
    if (!acc[dateKey]) {
      acc[dateKey] = { date: dateKey, present: 0, total: 0 };
    }

    acc[dateKey].total += 1;
    if (row.status === 'present') {
      acc[dateKey].present += 1;
    }

    return acc;
  }, {});

  const daily = Object.values(grouped).map((item) => ({
    ...item,
    percentage: item.total ? Math.round((item.present / item.total) * 100) : 0
  }));

  return {
    courseId,
    daily,
    records: rows
  };
};

const getFacultyAttendance = async ({ actor }) => {
  const filter = actor.role === 'faculty' ? { facultyId: actor.id } : {};
  const courses = await Course.find(filter).select('_id');
  const courseIds = courses.map((course) => course._id);

  return Attendance.find({
    $or: [{ course: { $in: courseIds } }, { courseId: { $in: courseIds } }]
  }).sort({ date: -1 });
};

module.exports = {
  markAttendance,
  getMyAttendance,
  getCourseAttendance,
  getFacultyAttendance
};
