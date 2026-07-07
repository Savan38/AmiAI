const Course = require('../models/Course');
const Student = require('../models/Student');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Notification = require('../models/Notification');
const CourseStudent = require('../models/CourseStudent');
const Enrollment = require('../models/Enrollment');
const Marks = require('../models/Marks');
const CourseMaterial = require('../models/CourseMaterial');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const mongoose = require('mongoose');
const courseSyncService = require('../services/courseSyncService');
const attendanceSyncService = require('../services/attendanceSyncService');
const resultSyncService = require('../services/resultSyncService');
const timetableService = require('../services/timetableService');
const { sendNotification: sendRealtimeNotification } = require('../services/notificationService');
const { safeNotify } = require('../utils/notify');

const getCourseStudentUserIds = async (courseId) => {
  const enrolled = await CourseStudent.find({ courseId }).select('studentId').lean();
  const studentIds = enrolled.map((row) => row.studentId).filter(Boolean);
  if (!studentIds.length) return [];

  const students = await Student.find({ _id: { $in: studentIds } }).select('userId').lean();
  return students.map((row) => String(row.userId)).filter(Boolean);
};

const getManagedCourseIds = async (user) => {
  const filter = user.role === 'faculty' ? { facultyId: user.id } : {};
  const courses = await Course.find(filter).select('_id');
  return courses.map((course) => course._id);
};

const assertCourseAccess = async (courseId, user) => {
  const filter = { _id: courseId };
  if (user.role === 'faculty') {
    filter.facultyId = user.id;
  }

  const course = await Course.findOne(filter);
  if (!course) {
    throw new ApiError(404, 'Course not found or access denied');
  }

  return course;
};

const getCourseStudents = asyncHandler(async (req, res) => {
  const courseId = req.params.courseId || req.params.id;
  await assertCourseAccess(courseId, req.user);

  const enrollments = await Enrollment.find({ $or: [{ course: courseId }, { courseId }] }).select('student studentId').lean();
  const studentIds = enrollments.map((item) => item.student || item.studentId).filter(Boolean);
  if (!studentIds.length) {
    return res.json({ success: true, data: [] });
  }

  const students = await Student.find({ _id: { $in: studentIds } })
    .populate('userId', 'name email')
    .sort({ enrollmentNo: 1 })
    .lean();

  const data = students.map((student) => ({
    _id: student._id,
    studentId: student._id,
    name: student.userId?.name || student.name || 'Student',
    email: student.userId?.email || '',
    enrollmentNo: student.enrollmentNo,
    department: student.department,
    semester: student.semester
  }));

  return res.json({ success: true, data });
});

const getAvailableStudents = asyncHandler(async (req, res) => {
  const courseId = req.params.courseId || req.params.id;
  await assertCourseAccess(courseId, req.user);

  const enrolled = await Enrollment.find({ $or: [{ course: courseId }, { courseId }] }).select('student studentId').lean();
  const enrolledIds = enrolled.map((item) => item.student || item.studentId).filter(Boolean);

  const students = await Student.find({ _id: { $nin: enrolledIds } })
    .populate('userId', 'name email')
    .sort({ enrollmentNo: 1 })
    .lean();

  const data = students.map((student) => ({
    _id: student._id,
    studentId: student._id,
    name: student.userId?.name || student.name || 'Student',
    email: student.userId?.email || '',
    enrollmentNo: student.enrollmentNo,
    department: student.department,
    semester: student.semester
  }));

  return res.json({ success: true, data });
});

const listStudents = asyncHandler(async (req, res) => {
  const students = await Student.find({})
    .populate('userId', 'name email')
    .sort({ enrollmentNo: 1 })
    .lean();

  const data = students.map((student) => ({
    studentId: student._id,
    name: student.userId?.name || student.name || 'Student',
    email: student.userId?.email || '',
    enrollmentNo: student.enrollmentNo,
    department: student.department,
    semester: student.semester
  }));

  return res.json({ success: true, data });
});

const addStudentToCourse = asyncHandler(async (req, res) => {
  const courseId = req.params.courseId || req.params.id;
  const { studentId } = req.body || {};

  console.log('courseId:', courseId);
  console.log('studentId:', studentId);
  console.log('user:', req.user);

  if (!courseId || !mongoose.Types.ObjectId.isValid(String(courseId))) {
    throw new ApiError(400, 'Invalid courseId');
  }

  if (!studentId) {
    throw new ApiError(400, 'Student ID required');
  }

  if (!mongoose.Types.ObjectId.isValid(String(studentId))) {
    throw new ApiError(400, 'Invalid studentId');
  }

  const course = await Course.findById(courseId).select('_id faculty facultyId students');
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  const ownerId = course.facultyId || course.faculty;
  if (req.user.role === 'faculty') {
    if (!ownerId || String(ownerId) !== String(req.user.id)) {
      throw new ApiError(403, 'Not your course');
    }
  }

  const student = await Student.findOne({
    $or: [{ _id: studentId }, { userId: studentId }]
  }).populate('userId', 'name email role');

  if (!student || !student.userId) {
    throw new ApiError(404, 'Student not found');
  }

  if (String(student.userId.role).toLowerCase() !== 'student') {
    throw new ApiError(404, 'Student not found');
  }

  const normalizedStudentId = String(student._id);
  const alreadyInCourseArray = Array.isArray(course.students)
    && course.students.some((id) => String(id) === normalizedStudentId);

  if (alreadyInCourseArray) {
    throw new ApiError(400, 'Student already added');
  }

  const exists = await CourseStudent.exists({ courseId: course._id, studentId: student._id });
  if (exists) {
    throw new ApiError(400, 'Student already added');
  }

  const payload = {
    courseId: course._id,
    studentId: student._id,
    name: student.userId.name || student.name || 'Student',
    email: student.userId.email,
    enrollmentNo: student.enrollmentNo
  };

  try {
    const enrolled = await CourseStudent.create(payload);

    await Enrollment.updateOne(
      {
        $or: [
          { student: payload.studentId, course: payload.courseId },
          { studentId: payload.studentId, courseId: payload.courseId }
        ]
      },
      {
        $set: {
          student: payload.studentId,
          course: payload.courseId,
          studentId: payload.studentId,
          courseId: payload.courseId,
          facultyId: ownerId || req.user.id
        }
      },
      { upsert: true }
    );

    await Course.updateOne(
      { _id: course._id },
      {
        $set: { faculty: ownerId || req.user.id, facultyId: ownerId || req.user.id },
        $addToSet: { students: payload.studentId }
      }
    );

    return res.status(201).json({ success: true, message: 'Student added successfully', data: enrolled });
  } catch (err) {
    if (err?.code === 11000) {
      throw new ApiError(400, 'Student already added');
    }
    console.error('ADD STUDENT ERROR:', err);
    throw err;
  }
});

const removeStudentFromCourse = asyncHandler(async (req, res) => {
  const courseId = req.params.courseId || req.params.id;
  await assertCourseAccess(courseId, req.user);

  const studentId = req.params.studentId || req.body.studentId;
  if (!studentId) {
    throw new ApiError(400, 'studentId is required');
  }

  const removed = await CourseStudent.findOneAndDelete({ courseId, studentId });
  if (!removed) {
    throw new ApiError(404, 'Student enrollment not found');
  }

  await Enrollment.deleteOne({
    $or: [
      { course: courseId, student: studentId },
      { courseId, studentId }
    ]
  });

  res.json({ success: true, message: 'Student removed successfully' });
});

const updateCourseSchedule = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { schedule, room } = req.body;

  if (!schedule && !room) throw new ApiError(400, 'schedule or room is required');

  const updated = await courseSyncService.updateCourse({
    actor: { id: req.user.id, role: req.user.role },
    courseId: id,
    payload: { schedule, room },
    app: req.app
  });

  res.json({ success: true, data: updated });
});

const markAttendance = asyncHandler(async (req, res) => {
  try {
    const { courseId, date, students } = req.body;
    const data = await attendanceSyncService.markAttendance({
      actor: { id: req.user.id, role: req.user.role },
      payload: {
        courseId,
        date,
        records: Array.isArray(students) ? students : []
      },
      app: req.app
    });

    const targetUsers = await getCourseStudentUserIds(courseId);
    await safeNotify({
      app: req.app,
      users: targetUsers,
      title: 'Attendance Marked',
      message: `Attendance has been marked for ${new Date(date).toLocaleDateString()}.`,
      type: 'attendance',
      role: 'student'
    });

    res.status(201).json({ success: true, message: 'Attendance marked successfully', data });
  } catch (err) {
    console.error('ATTENDANCE ERROR:', err);
    throw err;
  }
});

const getAttendanceByCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const attendance = await attendanceSyncService.getCourseAttendance({
    actor: { id: req.user.id, role: req.user.role },
    courseId
  });
  res.json({ success: true, data: attendance });
});

const getFacultyAttendance = asyncHandler(async (req, res) => {
  const attendance = await attendanceSyncService.getFacultyAttendance({
    actor: { id: req.user.id, role: req.user.role }
  });
  res.json({ success: true, data: attendance });
});

const getFacultyTimetable = asyncHandler(async (req, res) => {
  const data = await timetableService.getFacultySlots({
    actor: { id: req.user.id, role: req.user.role }
  });
  res.json({ success: true, data });
});

const updateFacultyTimetableSlot = asyncHandler(async (req, res) => {
  const data = await timetableService.updateFacultySlot({
    actor: { id: req.user.id, role: req.user.role },
    slotId: req.params.id,
    payload: req.body
  });

  const targetUsers = await User.find({
    role: 'student',
    department: String(data?.course?.department || '').trim(),
    semester: Number(data?.course?.semester),
    isActive: true
  }).select('_id').lean();

  await safeNotify({
    app: req.app,
    users: targetUsers.map((user) => String(user._id)),
    title: 'Class Schedule Updated',
    message: `${data?.course?.code || 'Course'}: ${data?.day} ${data?.startTime}-${data?.endTime} in ${data?.room}.`,
    type: 'timetable',
    role: 'student'
  });

  res.json({ success: true, data });
});

const createAssignment = asyncHandler(async (req, res) => {
  const { courseId, title, description, dueDate } = req.body;
  if (!courseId || !title || !dueDate) {
    throw new ApiError(400, 'courseId, title and dueDate are required');
  }

  await assertCourseAccess(courseId, req.user);
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const assignment = await Assignment.create({
    courseId,
    title,
    description,
    dueDate,
    uploadedBy: req.user.id,
    fileUrl,
    status: 'pending'
  });

  const targetUsers = await getCourseStudentUserIds(courseId);
  await sendRealtimeNotification({
    app: req.app,
    users: targetUsers,
    title: 'New Assignment Uploaded',
    message: `${title} has been posted. Check your dashboard for details.`,
    type: 'assignment',
    role: 'student'
  });

  res.status(201).json({ success: true, data: assignment });
});

const getAssignmentsByCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  await assertCourseAccess(courseId, req.user);

  const assignments = await Assignment.find({ courseId }).sort({ dueDate: 1 });
  res.json({ success: true, data: assignments });
});

const deleteAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const assignment = await Assignment.findById(id);
  if (!assignment) {
    throw new ApiError(404, 'Assignment not found');
  }

  await assertCourseAccess(assignment.courseId, req.user);
  await Assignment.findByIdAndDelete(id);
  res.json({ success: true, message: 'Assignment deleted successfully' });
});

const uploadCourseMaterial = asyncHandler(async (req, res) => {
  const { courseId, title, type } = req.body;
  if (!courseId || !title) {
    throw new ApiError(400, 'courseId and title are required');
  }

  await assertCourseAccess(courseId, req.user);
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const material = await CourseMaterial.create({
    courseId,
    title,
    type: type || 'document',
    fileUrl,
    uploadedBy: req.user.id
  });

  const targetUsers = await getCourseStudentUserIds(courseId);
  await sendRealtimeNotification({
    app: req.app,
    users: targetUsers,
    title: 'New Lecture Material',
    message: `${title} has been added to your course resources.`,
    type: 'general',
    role: 'student'
  });

  res.status(201).json({ success: true, data: material });
});

const listCourseMaterials = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  await assertCourseAccess(courseId, req.user);

  const materials = await CourseMaterial.find({ courseId }).sort({ createdAt: -1 });
  res.json({ success: true, data: materials });
});

const deleteCourseMaterial = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const material = await CourseMaterial.findById(id);
  if (!material) {
    throw new ApiError(404, 'Material not found');
  }

  await assertCourseAccess(material.courseId, req.user);
  await CourseMaterial.findByIdAndDelete(id);
  res.json({ success: true, message: 'Material deleted successfully' });
});

const addMarks = asyncHandler(async (req, res) => {
  const { studentId, courseId, examType, obtained, total } = req.body;
  if (!studentId || !courseId || !examType || obtained === undefined || total === undefined) {
    throw new ApiError(400, 'studentId, courseId, examType, obtained and total are required');
  }

  await assertCourseAccess(courseId, req.user);
  const exists = await Marks.findOne({ studentId, courseId, examType });
  if (exists) {
    throw new ApiError(409, 'Marks already exist for this student and exam type');
  }

  const marks = await Marks.create({ studentId, courseId, examType, obtained, total });
  res.status(201).json({ success: true, data: marks });
});

const updateMarks = asyncHandler(async (req, res) => {
  const { studentId, courseId, examType, obtained, total } = req.body;
  if (!studentId || !courseId || !examType) {
    throw new ApiError(400, 'studentId, courseId and examType are required');
  }

  await assertCourseAccess(courseId, req.user);

  const marks = await Marks.findOneAndUpdate(
    { studentId, courseId, examType },
    {
      $set: {
        ...(obtained !== undefined ? { obtained } : {}),
        ...(total !== undefined ? { total } : {})
      }
    },
    { new: true }
  );

  if (!marks) {
    throw new ApiError(404, 'Marks record not found');
  }

  res.json({ success: true, data: marks });
});

const getMarksByCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  await assertCourseAccess(courseId, req.user);

  const marks = await Marks.find({ courseId }).sort({ createdAt: -1 });
  res.json({ success: true, data: marks });
});

const createResult = asyncHandler(async (req, res) => {
  const data = await resultSyncService.createFacultyResult({
    actor: { id: req.user.id, role: req.user.role },
    payload: req.body,
    app: req.app
  });
  res.status(201).json({ success: true, data });
});

const listResults = asyncHandler(async (req, res) => {
  const data = await resultSyncService.listFacultyResults({
    actor: { id: req.user.id, role: req.user.role },
    query: req.query
  });
  res.json({ success: true, data });
});

const updateResult = asyncHandler(async (req, res) => {
  const data = await resultSyncService.updateFacultyResult({
    actor: { id: req.user.id, role: req.user.role },
    resultId: req.params.id,
    payload: req.body
  });
  res.json({ success: true, data });
});

const deleteResult = asyncHandler(async (req, res) => {
  await resultSyncService.deleteFacultyResult({
    actor: { id: req.user.id, role: req.user.role },
    resultId: req.params.id
  });
  res.json({ success: true, message: 'Result deleted successfully' });
});

const createExam = asyncHandler(async (req, res) => {
  const { courseId, title, date, duration, room, maxMarks } = req.body;
  if (!courseId || !title || !date || !duration || !room) {
    throw new ApiError(400, 'courseId, title, date, duration and room are required');
  }

  await assertCourseAccess(courseId, req.user);

  const exam = await Exam.create({
    courseId,
    name: title,
    date,
    durationMinutes: duration,
    room,
    maxMarks: maxMarks || 100,
    status: 'upcoming'
  });

  const targetUsers = await getCourseStudentUserIds(courseId);
  await safeNotify({
    app: req.app,
    users: targetUsers,
    title: 'New Exam Scheduled',
    message: `${title} is scheduled on ${new Date(date).toLocaleString()} in ${room}.`,
    type: 'exam',
    role: 'student'
  });

  res.status(201).json({ success: true, data: exam });
});

const updateExam = asyncHandler(async (req, res) => {
  const { examId, title, date, duration, room, maxMarks, status } = req.body;
  if (!examId) {
    throw new ApiError(400, 'examId is required');
  }

  const exam = await Exam.findById(examId);
  if (!exam) {
    throw new ApiError(404, 'Exam not found');
  }

  await assertCourseAccess(exam.courseId, req.user);

  const updated = await Exam.findByIdAndUpdate(
    examId,
    {
      $set: {
        ...(title ? { name: title } : {}),
        ...(date ? { date } : {}),
        ...(duration ? { durationMinutes: duration } : {}),
        ...(room ? { room } : {}),
        ...(maxMarks ? { maxMarks } : {}),
        ...(status ? { status } : {})
      }
    },
    { new: true }
  );

  const targetUsers = await getCourseStudentUserIds(updated.courseId);
  await safeNotify({
    app: req.app,
    users: targetUsers,
    title: 'Exam Schedule Updated',
    message: `${updated.name} is now set to ${new Date(updated.date).toLocaleString()} in ${updated.room}.`,
    type: 'exam',
    role: 'student'
  });

  res.json({ success: true, data: updated });
});

const deleteExam = asyncHandler(async (req, res) => {
  const { examId } = req.body;
  if (!examId) {
    throw new ApiError(400, 'examId is required');
  }

  const exam = await Exam.findById(examId);
  if (!exam) {
    throw new ApiError(404, 'Exam not found');
  }

  await assertCourseAccess(exam.courseId, req.user);
  await Exam.findByIdAndDelete(examId);
  res.json({ success: true, message: 'Exam deleted successfully' });
});

const getFacultyExams = asyncHandler(async (req, res) => {
  const courseIds = await getManagedCourseIds(req.user);
  const exams = await Exam.find({ courseId: { $in: courseIds } }).sort({ date: 1 });
  res.json({ success: true, data: exams });
});

const sendNotification = asyncHandler(async (req, res) => {
  const { title, message, targetRole = 'student', courseId } = req.body;
  if (!title || !message) {
    throw new ApiError(400, 'title and message are required');
  }

  let targetUserIds = [];
  if (courseId) {
    await assertCourseAccess(courseId, req.user);
    const enrolled = await CourseStudent.find({ courseId }).select('studentId');
    const studentIds = enrolled.map((row) => row.studentId);
    const students = await Student.find({ _id: { $in: studentIds } }).select('userId');
    targetUserIds = students.map((student) => student.userId);
  } else {
    const users = await User.find({ role: targetRole }).select('_id');
    targetUserIds = users.map((user) => user._id);
  }

  if (targetUserIds.length === 0) {
    return res.status(201).json({ success: true, data: [], message: 'No target users found' });
  }

  const created = await sendRealtimeNotification({
    app: req.app,
    users: targetUserIds,
    title,
    message,
    type: 'general',
    role: targetRole
  });

  res.status(201).json({ success: true, data: created });
});

const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json({ success: true, data: notifications });
});

const getFacultyDashboard = asyncHandler(async (req, res) => {
  const courseIds = await getManagedCourseIds(req.user);

  const [totalStudents, courses, pendingEvaluations, attendanceAggregate] = await Promise.all([
    CourseStudent.countDocuments({ courseId: { $in: courseIds } }),
    Course.countDocuments({ _id: { $in: courseIds } }),
    Assignment.countDocuments({ courseId: { $in: courseIds }, status: { $in: ['pending', 'submitted'] } }),
    Attendance.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      {
        $group: {
          _id: null,
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          total: { $sum: 1 }
        }
      }
    ])
  ]);

  const now = new Date();
  const dayShort = now.toLocaleDateString('en-US', { weekday: 'short' });
  const classesToday = await Course.countDocuments({
    _id: { $in: courseIds },
    schedule: { $regex: dayShort, $options: 'i' }
  });

  const avgAttendance = attendanceAggregate[0]
    ? Math.round((attendanceAggregate[0].present / Math.max(attendanceAggregate[0].total, 1)) * 100)
    : 0;

  res.json({
    success: true,
    data: {
      totalStudents,
      courses,
      pendingEvaluations,
      classesToday,
      avgAttendance
    }
  });
});

const globalSearch = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.json({ success: true, data: { courses: [], students: [], exams: [], assignments: [] } });
  }

  const courseIds = await getManagedCourseIds(req.user);
  const regex = new RegExp(q, 'i');

  const [courses, students, exams, assignments] = await Promise.all([
    Course.find({ _id: { $in: courseIds }, $or: [{ code: regex }, { name: regex }] }).limit(8),
    CourseStudent.find({ courseId: { $in: courseIds }, $or: [{ name: regex }, { email: regex }, { enrollmentNo: regex }] }).limit(8),
    Exam.find({ courseId: { $in: courseIds }, name: regex }).limit(8),
    Assignment.find({ courseId: { $in: courseIds }, title: regex }).limit(8)
  ]);

  res.json({ success: true, data: { courses, students, exams, assignments } });
});

module.exports = {
  getCourseStudents,
  getAvailableStudents,
  listStudents,
  addStudentToCourse,
  removeStudentFromCourse,
  updateCourseSchedule,
  markAttendance,
  getFacultyAttendance,
  getAttendanceByCourse,
  getFacultyTimetable,
  updateFacultyTimetableSlot,
  createAssignment,
  getAssignmentsByCourse,
  deleteAssignment,
  uploadCourseMaterial,
  listCourseMaterials,
  deleteCourseMaterial,
  addMarks,
  updateMarks,
  getMarksByCourse,
  createResult,
  listResults,
  updateResult,
  deleteResult,
  createExam,
  updateExam,
  deleteExam,
  getFacultyExams,
  sendNotification,
  listNotifications,
  getFacultyDashboard,
  globalSearch
};
