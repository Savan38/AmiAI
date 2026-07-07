const mongoose = require('mongoose');
const Course = require('../models/Course');
const CourseStudent = require('../models/CourseStudent');
const Enrollment = require('../models/Enrollment');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');
const Fee = require('../models/Fee');
const Exam = require('../models/Exam');
const Marks = require('../models/Marks');
const Attendance = require('../models/Attendance');
const Notification = require('../models/Notification');
const Approval = require('../models/Approval');
const Placement = require('../models/Placement');
const Scholarship = require('../models/Scholarship');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { logAudit } = require('../utils/audit');
const timetableService = require('../services/timetableService');
const { safeNotify } = require('../utils/notify');
const { normalizeRole, isAllowedRole } = require('../constants/roles');

const permissionMatrix = {
  admin: [
    'users.read',
    'users.write',
    'courses.read',
    'courses.write',
    'attendance.write',
    'exams.write',
    'results.write',
    'notifications.write',
    'fees.write',
    'reports.read',
    'approvals.write',
    'logs.read'
  ],
  faculty: ['courses.read', 'attendance.write', 'exams.write', 'results.write'],
  student: ['courses.read']
};

const getStudentUserIdsByAcademicScope = async ({ department, semester }) => {
  const normalizedDepartment = String(department || '').trim();
  const normalizedSemester = Number(semester);
  if (!normalizedDepartment || !Number.isInteger(normalizedSemester)) return [];

  const users = await User.find({
    role: 'student',
    department: normalizedDepartment,
    semester: normalizedSemester,
    isActive: true
  }).select('_id').lean();

  return users.map((user) => String(user._id));
};

const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    totalFaculty,
    totalCourses,
    pendingApprovals,
    feeDefaulters,
    revenueAgg,
    recentApprovals
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'faculty' }),
    Course.countDocuments({}),
    Approval.countDocuments({ status: 'pending' }),
    Fee.countDocuments({ status: { $in: ['pending', 'overdue'] } }),
    Fee.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Approval.find({ status: 'pending' }).sort({ createdAt: -1 }).limit(5)
  ]);

  res.json({
    success: true,
    data: {
      totalStudents,
      totalFaculty,
      totalCourses,
      pendingApprovals,
      feeDefaulters,
      revenue: revenueAgg[0]?.total || 0,
      recentApprovals,
      trends: {
        students: [2100, 2200, 2300, 2400, totalStudents],
        revenue: [9000000, 10500000, 12000000, 13500000, revenueAgg[0]?.total || 0]
      }
    }
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const { q = '', search = '', role } = req.query;
  const queryText = String(search || q || '').trim();
  const normalizedRole = normalizeRole(role);
  const filter = {};

  if (normalizedRole && isAllowedRole(normalizedRole)) {
    filter.role = new RegExp(`^${normalizedRole}$`, 'i');
  }

  if (queryText) {
    const regex = new RegExp(queryText, 'i');
    filter.$or = [{ name: regex }, { email: regex }, { department: regex }];
  }

  const users = await User.find(filter)
    .select('-password -refreshToken')
    .sort({ createdAt: -1 })
    .lean();

  const dedupedUsers = Array.from(
    new Map(users.map((user) => [String(user.email || user._id), user])).values()
  );

  const data = dedupedUsers.map((user) => ({
    ...user,
    id: String(user._id),
    role: normalizeRole(user.role)
  }));

  console.log('QUERY ROLE:', req.query.role);
  console.log('FILTER:', filter);
  console.log('RESULT:', data.length);

  res.json({ success: true, data });
});

const listStudents = asyncHandler(async (req, res) => {
  const students = await Student.find({})
    .populate('userId', 'name email')
    .sort({ enrollmentNo: 1 })
    .lean();

  const data = students.map((student) => ({
    _id: student._id,
    studentId: student._id,
    enrollmentNo: student.enrollmentNo,
    department: student.department,
    semester: student.semester,
    user: {
      name: student.userId?.name || student.name || 'Student',
      email: student.userId?.email || ''
    }
  }));

  res.json({ success: true, data });
});

const getCourseStudents = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  const enrollments = await Enrollment.find({
    $or: [{ course: courseId }, { courseId }]
  }).select('student studentId').lean();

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
    enrollmentNo: student.enrollmentNo,
    department: student.department,
    semester: student.semester,
    user: {
      name: student.userId?.name || student.name || 'Student',
      email: student.userId?.email || ''
    }
  }));

  return res.json({ success: true, data });
});

const getAvailableStudentsByCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  const enrolled = await Enrollment.find({
    $or: [{ course: courseId }, { courseId }]
  }).select('student studentId').lean();

  const enrolledIds = enrolled.map((item) => item.student || item.studentId).filter(Boolean);

  const students = await Student.find({ _id: { $nin: enrolledIds } })
    .populate('userId', 'name email')
    .sort({ enrollmentNo: 1 })
    .lean();

  const data = students.map((student) => ({
    _id: student._id,
    studentId: student._id,
    enrollmentNo: student.enrollmentNo,
    department: student.department,
    semester: student.semester,
    user: {
      name: student.userId?.name || student.name || 'Student',
      email: student.userId?.email || ''
    }
  }));

  return res.json({ success: true, data });
});

const createStudentByAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, department, semester, enrollmentNumber } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'name, email and password are required');
  }

  if (!department || !String(department).trim()) {
    throw new ApiError(400, 'department is required');
  }

  if (semester === undefined || semester === null || Number.isNaN(Number(semester))) {
    throw new ApiError(400, 'semester is required');
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'User already exists');
  }

  const normalizedEnrollmentNo = enrollmentNumber && String(enrollmentNumber).trim();
  const normalizedDepartment = String(department).trim().toUpperCase();
  const normalizedSemester = Number(semester);

  if (!Number.isInteger(normalizedSemester) || normalizedSemester < 1 || normalizedSemester > 12) {
    throw new ApiError(400, 'semester must be an integer between 1 and 12');
  }

  if (normalizedEnrollmentNo) {
    const existingEnrollment = await Student.findOne({ enrollmentNo: normalizedEnrollmentNo }).select('_id');
    if (existingEnrollment) {
      throw new ApiError(409, 'Enrollment number already exists');
    }
  }

  const enrollmentNo = normalizedEnrollmentNo || await Student.generateUniqueEnrollmentNo();

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: 'student',
    department: normalizedDepartment,
    semester: normalizedSemester
  });

  const student = await Student.create({
    userId: user._id,
    name: user.name,
    department: normalizedDepartment,
    semester: normalizedSemester,
    enrollmentNo,
    cgpa: 0
  });

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'create_student',
    module: 'users',
    metadata: { studentId: String(student._id), userId: String(user._id) }
  });

  res.status(201).json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        semester: user.semester
      },
      student
    }
  });
});

const getUserProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id).select('-password -refreshToken');
  if (!user) throw new ApiError(404, 'User not found');

  let studentMeta = null;
  let attendanceSummary = null;
  let feeSummary = null;

  if (user.role === 'student') {
    const student = await Student.findOne({ userId: user._id });
    if (student) {
      const attendance = await Attendance.aggregate([
        { $match: { studentId: student._id } },
        {
          $group: {
            _id: null,
            present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
            total: { $sum: 1 }
          }
        }
      ]);

      const fees = await Fee.aggregate([
        { $match: { studentId: student._id } },
        {
          $group: {
            _id: null,
            pending: {
              $sum: {
                $cond: [{ $in: ['$status', ['pending', 'overdue']] }, '$amount', 0]
              }
            },
            paid: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0] } }
          }
        }
      ]);

      studentMeta = student;
      attendanceSummary = attendance[0] || { present: 0, total: 0 };
      feeSummary = fees[0] || { pending: 0, paid: 0 };
    }
  }

  res.json({ success: true, data: { user, studentMeta, attendanceSummary, feeSummary } });
});

const updateUserRolePermissions = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, permissions } = req.body;

  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');

  if (role) user.role = role;
  if (Array.isArray(permissions)) user.permissions = permissions;

  await user.save();

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'update_user_role_permissions',
    module: 'users',
    metadata: { targetUserId: id, role: user.role, permissions: user.permissions }
  });

  res.json({ success: true, data: user });
});

const getPermissionMatrix = asyncHandler(async (req, res) => {
  res.json({ success: true, data: permissionMatrix });
});

const listApprovals = asyncHandler(async (req, res) => {
  const approvals = await Approval.find({}).sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, data: approvals });
});

const decideApproval = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, reviewNote } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    throw new ApiError(400, 'status must be approved or rejected');
  }

  const approval = await Approval.findById(id);
  if (!approval) throw new ApiError(404, 'Approval request not found');

  approval.status = status;
  approval.reviewNote = reviewNote || '';
  approval.reviewedBy = req.user.id;
  await approval.save();

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'approval_decision',
    module: 'approvals',
    metadata: { approvalId: id, status }
  });

  res.json({ success: true, data: approval });
});

const listCourses = asyncHandler(async (req, res) => {
  const rawCount = await Course.countDocuments({});
  const courses = await Course.find({}).populate('facultyId', 'name email').sort({ createdAt: -1 });
  console.log('Role:', req.user.role);
  console.log('Courses fetched (raw):', rawCount);
  console.log('Courses returned:', courses.length);
  res.json({ success: true, data: courses });
});

const createCourse = asyncHandler(async (req, res) => {
  const { code, name, title, department, semester, credits, facultyId, schedule, room } = req.body;

  const normalizedCode = String(code || '').trim().toUpperCase();
  const normalizedTitle = String(title || name || '').trim();
  const normalizedDepartment = String(department || '').trim();
  const normalizedSemester = Number(semester);
  const normalizedCredits = Number(credits);
  const normalizedSchedule = String(schedule || '').trim();
  const normalizedRoom = String(room || '').trim();

  if (!normalizedCode) {
    throw new ApiError(400, 'course code is required');
  }

  if (!normalizedTitle) {
    throw new ApiError(400, 'course title is required');
  }

  if (!normalizedDepartment) {
    throw new ApiError(400, 'department is required');
  }

  if (semester === undefined || semester === null || Number.isNaN(normalizedSemester)) {
    throw new ApiError(400, 'semester is required');
  }

  if (!Number.isInteger(normalizedSemester) || normalizedSemester < 1 || normalizedSemester > 12) {
    throw new ApiError(400, 'semester must be an integer between 1 and 12');
  }

  if (Number.isNaN(normalizedCredits)) {
    throw new ApiError(400, 'credits is required');
  }

  if (normalizedCredits < 1 || normalizedCredits > 6) {
    throw new ApiError(400, 'credits must be between 1 and 6');
  }

  const duplicateByCode = await Course.findOne({ code: normalizedCode }).select('_id').lean();
  if (duplicateByCode) {
    throw new ApiError(409, 'Course code already exists');
  }

  let normalizedFacultyId = null;
  if (facultyId) {
    if (!mongoose.Types.ObjectId.isValid(String(facultyId))) {
      throw new ApiError(400, 'Invalid facultyId');
    }

    const facultyUser = await User.findOne({ _id: facultyId, role: 'faculty' }).select('_id').lean();
    if (!facultyUser) {
      throw new ApiError(400, 'Assigned faculty not found');
    }

    normalizedFacultyId = facultyUser._id;
  }

  let course;
  try {
    course = await Course.create({
      code: normalizedCode,
      name: normalizedTitle,
      title: normalizedTitle,
      department: normalizedDepartment,
      semester: normalizedSemester,
      credits: normalizedCredits,
      facultyId: normalizedFacultyId,
      schedule: normalizedSchedule,
      room: normalizedRoom
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, 'Course code already exists');
    }
    throw error;
  }

  const check = await Course.findById(course._id).lean();
  if (process.env.NODE_ENV !== 'production') {
    console.log('Saved course:', course);
    console.log('Verify saved:', check);
  }

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'create_course',
    module: 'courses',
    metadata: { courseId: course._id }
  });

  const targetUsers = await getStudentUserIdsByAcademicScope({
    department: normalizedDepartment,
    semester: normalizedSemester
  });
  await safeNotify({
    app: req.app,
    users: targetUsers,
    title: 'New Course Added',
    message: `${normalizedCode} - ${normalizedTitle} has been added for Semester ${normalizedSemester}.`,
    type: 'course',
    role: 'student'
  });

  res.status(201).json({ success: true, data: course });
});

const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!req.body.department || !String(req.body.department).trim()) {
    throw new ApiError(400, 'department is required');
  }

  if (req.body.semester === undefined || req.body.semester === null || Number.isNaN(Number(req.body.semester))) {
    throw new ApiError(400, 'semester is required');
  }

  const payload = {
    ...req.body,
    department: String(req.body.department).trim(),
    semester: Number(req.body.semester)
  };

  if (Object.prototype.hasOwnProperty.call(payload, 'facultyId') && !payload.facultyId) {
    payload.facultyId = null;
  }

  if (payload.name && !payload.title) payload.title = payload.name;
  if (payload.title && !payload.name) payload.name = payload.title;

  const updated = await Course.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Course not found');

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'update_course',
    module: 'courses',
    metadata: { courseId: id }
  });

  res.json({ success: true, data: updated });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const removed = await Course.findByIdAndDelete(id);
  if (!removed) throw new ApiError(404, 'Course not found');

  await CourseStudent.deleteMany({ courseId: id });
  await Enrollment.deleteMany({ courseId: id });

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'delete_course',
    module: 'courses',
    metadata: { courseId: id }
  });

  res.json({ success: true, message: 'Course deleted successfully' });
});

const enrollStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { studentId } = req.body;

  if (!studentId) {
    throw new ApiError(400, 'studentId is required');
  }

  const existingEnrollment = await Enrollment.findOne({
    $or: [
      { student: studentId, course: id },
      { studentId, courseId: id }
    ]
  }).select('_id');
  if (existingEnrollment) {
    throw new ApiError(409, 'Student already enrolled in this course');
  }

  const student = await Student.findById(studentId).populate('userId', 'name email');
  if (!student || !student.userId) throw new ApiError(404, 'Student not found');

  const enrollment = await CourseStudent.findOneAndUpdate(
    { courseId: id, studentId: student._id },
    {
      $setOnInsert: {
        courseId: id,
        studentId: student._id,
        name: student.userId.name,
        email: student.userId.email,
        enrollmentNo: student.enrollmentNo
      }
    },
    { upsert: true, new: true }
  );

  const course = await Course.findById(id).select('facultyId');
  await Enrollment.updateOne(
    {
      $or: [
        { student: student._id, course: id },
        { studentId: student._id, courseId: id }
      ]
    },
    {
      $set: {
        student: student._id,
        course: id,
        studentId: student._id,
        courseId: id,
        facultyId: course?.facultyId || req.user.id
      }
    },
    { upsert: true }
  );

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'enroll_student',
    module: 'courses',
    metadata: { courseId: id, studentId }
  });

  res.status(201).json({ success: true, data: enrollment });
});

const removeEnrollment = asyncHandler(async (req, res) => {
  const { courseId, studentId } = req.params;
  if (!studentId) {
    throw new ApiError(400, 'studentId is required');
  }

  await CourseStudent.deleteOne({ courseId, studentId });
  const removed = await Enrollment.findOneAndDelete({
    $or: [
      { course: courseId, student: studentId },
      { courseId, studentId }
    ]
  });

  if (!removed) {
    throw new ApiError(404, 'Student enrollment not found');
  }

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'remove_enrollment',
    module: 'courses',
    metadata: { courseId, studentId }
  });

  res.json({ success: true, message: 'Student removed successfully' });
});

const createTimetableSlot = asyncHandler(async (req, res) => {
  const data = await timetableService.createAdminSlot({
    actor: { id: req.user.id, role: req.user.role },
    payload: req.body
  });

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'create_timetable_slot',
    module: 'timetable',
    metadata: { slotId: String(data._id) }
  });

  const targetUsers = await getStudentUserIdsByAcademicScope({
    department: data?.course?.department,
    semester: data?.course?.semester
  });
  await safeNotify({
    app: req.app,
    users: targetUsers,
    title: 'New Class Scheduled',
    message: `${data?.course?.code || 'Course'}: ${data?.day} ${data?.startTime}-${data?.endTime} in ${data?.room}.`,
    type: 'timetable',
    role: 'student'
  });
  await safeNotify({
    app: req.app,
    users: data?.faculty?._id ? [String(data.faculty._id)] : [],
    title: 'Timetable Assigned',
    message: `${data?.course?.code || 'Course'}: ${data?.day} ${data?.startTime}-${data?.endTime} in ${data?.room}.`,
    type: 'timetable',
    role: 'faculty'
  });

  res.status(201).json({ success: true, data });
});

const listTimetableSlots = asyncHandler(async (req, res) => {
  const data = await timetableService.getAllSlots();
  res.json({ success: true, data });
});

const updateTimetableSlot = asyncHandler(async (req, res) => {
  const data = await timetableService.updateAdminSlot({
    actor: { id: req.user.id, role: req.user.role },
    slotId: req.params.id,
    payload: req.body
  });

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'update_timetable_slot',
    module: 'timetable',
    metadata: { slotId: req.params.id }
  });

  const targetUsers = await getStudentUserIdsByAcademicScope({
    department: data?.course?.department,
    semester: data?.course?.semester
  });
  await safeNotify({
    app: req.app,
    users: targetUsers,
    title: 'Class Schedule Updated',
    message: `${data?.course?.code || 'Course'}: ${data?.day} ${data?.startTime}-${data?.endTime} in ${data?.room}.`,
    type: 'timetable',
    role: 'student'
  });
  await safeNotify({
    app: req.app,
    users: data?.faculty?._id ? [String(data.faculty._id)] : [],
    title: 'Timetable Updated',
    message: `${data?.course?.code || 'Course'}: ${data?.day} ${data?.startTime}-${data?.endTime} in ${data?.room}.`,
    type: 'timetable',
    role: 'faculty'
  });

  res.json({ success: true, data });
});

const deleteTimetableSlot = asyncHandler(async (req, res) => {
  await timetableService.deleteAdminSlot({ slotId: req.params.id });

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'delete_timetable_slot',
    module: 'timetable',
    metadata: { slotId: req.params.id }
  });

  res.json({ success: true, message: 'Timetable slot deleted successfully' });
});

const listAttendance = asyncHandler(async (req, res) => {
  const { courseId, date } = req.query;
  const filter = {};
  if (courseId) {
    filter.$or = [{ course: courseId }, { courseId }];
  }
  if (date) {
    const day = new Date(date);
    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    filter.date = { $gte: day, $lt: next };
  }

  const attendance = await Attendance.find(filter).sort({ date: -1 });
  res.json({ success: true, data: attendance });
});

const updateAttendance = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const updated = await Attendance.findByIdAndUpdate(id, { $set: { status } }, { new: true });
  if (!updated) throw new ApiError(404, 'Attendance row not found');

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'update_attendance',
    module: 'attendance',
    metadata: { attendanceId: id, status }
  });

  res.json({ success: true, data: updated });
});

const bulkUpsertAttendance = asyncHandler(async (req, res) => {
  const { rows = [] } = req.body;
  if (!Array.isArray(rows) || rows.length === 0) throw new ApiError(400, 'rows are required');

  const operations = rows.map((row) => ({
    updateOne: {
      filter: {
        student: row.studentId,
        course: row.courseId,
        date: new Date(row.date)
      },
      update: {
        $set: {
          student: row.studentId,
          studentId: row.studentId,
          course: row.courseId,
          courseId: row.courseId,
          faculty: row.facultyId || req.user.id,
          status: row.status === 'absent' ? 'absent' : 'present',
          markedBy: req.user.id
        }
      },
      upsert: true
    }
  }));

  await Attendance.bulkWrite(operations);

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'bulk_upsert_attendance',
    module: 'attendance',
    metadata: { count: rows.length }
  });

  res.json({ success: true, message: 'Attendance uploaded successfully' });
});

const listExams = asyncHandler(async (req, res) => {
  const exams = await Exam.find({}).sort({ date: 1 });
  res.json({ success: true, data: exams });
});

const createExam = asyncHandler(async (req, res) => {
  const { courseId, title, date, duration, room, maxMarks = 100 } = req.body;
  const exam = await Exam.create({
    courseId,
    name: title,
    date,
    durationMinutes: duration,
    room,
    maxMarks,
    status: 'upcoming'
  });

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'create_exam',
    module: 'exams',
    metadata: { examId: exam._id }
  });

  const course = await Course.findById(courseId).select('department semester code').lean();
  const targetUsers = await getStudentUserIdsByAcademicScope({
    department: course?.department,
    semester: course?.semester
  });
  await safeNotify({
    app: req.app,
    users: targetUsers,
    title: 'New Exam Scheduled',
    message: `${course?.code || 'Course'} exam scheduled on ${new Date(exam.date).toLocaleString()} in ${exam.room}.`,
    type: 'exam',
    role: 'student'
  });

  res.status(201).json({ success: true, data: exam });
});

const updateExam = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updated = await Exam.findByIdAndUpdate(
    id,
    {
      $set: {
        ...(req.body.title ? { name: req.body.title } : {}),
        ...(req.body.date ? { date: req.body.date } : {}),
        ...(req.body.duration ? { durationMinutes: req.body.duration } : {}),
        ...(req.body.room ? { room: req.body.room } : {}),
        ...(req.body.maxMarks ? { maxMarks: req.body.maxMarks } : {}),
        ...(req.body.status ? { status: req.body.status } : {})
      }
    },
    { new: true }
  );

  if (!updated) throw new ApiError(404, 'Exam not found');

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'update_exam',
    module: 'exams',
    metadata: { examId: id }
  });

  const course = await Course.findById(updated.courseId).select('department semester code').lean();
  const targetUsers = await getStudentUserIdsByAcademicScope({
    department: course?.department,
    semester: course?.semester
  });
  await safeNotify({
    app: req.app,
    users: targetUsers,
    title: 'Exam Schedule Updated',
    message: `${course?.code || 'Course'} exam updated to ${new Date(updated.date).toLocaleString()} in ${updated.room}.`,
    type: 'exam',
    role: 'student'
  });

  res.json({ success: true, data: updated });
});

const deleteExam = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const removed = await Exam.findByIdAndDelete(id);
  if (!removed) throw new ApiError(404, 'Exam not found');

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'delete_exam',
    module: 'exams',
    metadata: { examId: id }
  });

  res.json({ success: true, message: 'Exam deleted successfully' });
});

const upsertResult = asyncHandler(async (req, res) => {
  const { studentId, courseId, examType, obtained, total } = req.body;
  const marks = await Marks.findOneAndUpdate(
    { studentId, courseId, examType },
    { $set: { obtained, total } },
    { upsert: true, new: true }
  );

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'upsert_result',
    module: 'results',
    metadata: { studentId, courseId, examType }
  });

  res.json({ success: true, data: marks });
});

const bulkUpsertResults = asyncHandler(async (req, res) => {
  const { rows = [] } = req.body;
  if (!Array.isArray(rows) || rows.length === 0) throw new ApiError(400, 'rows are required');

  for (const row of rows) {
    // eslint-disable-next-line no-await-in-loop
    await Marks.findOneAndUpdate(
      { studentId: row.studentId, courseId: row.courseId, examType: row.examType },
      { $set: { obtained: row.obtained, total: row.total } },
      { upsert: true }
    );
  }

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'bulk_upsert_results',
    module: 'results',
    metadata: { count: rows.length }
  });

  res.json({ success: true, message: 'Results uploaded successfully' });
});

const listFees = asyncHandler(async (req, res) => {
  const fees = await Fee.find({}).sort({ dueDate: -1 });
  res.json({ success: true, data: fees });
});

const markFeePaid = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const fee = await Fee.findByIdAndUpdate(
    id,
    { $set: { status: 'paid', paidAt: new Date() } },
    { new: true }
  );

  if (!fee) throw new ApiError(404, 'Fee record not found');

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'mark_fee_paid',
    module: 'fees',
    metadata: { feeId: id }
  });

  res.json({ success: true, data: fee });
});

const listPlacements = asyncHandler(async (req, res) => {
  const items = await Placement.find({}).sort({ driveDate: 1 });
  res.json({ success: true, data: items });
});

const createPlacement = asyncHandler(async (req, res) => {
  const item = await Placement.create({ ...req.body, createdBy: req.user.id });

  await sendRealtimeNotification({
    app: req.app,
    title: 'New Placement Drive',
    message: `${item.company} is hiring for ${item.role}. Check placement module for details.`,
    type: 'placement',
    role: 'student'
  });

  await logAudit({ userId: req.user.id, role: req.user.role, action: 'create_placement', module: 'placements', metadata: { placementId: item._id } });
  res.status(201).json({ success: true, data: item });
});

const updatePlacement = asyncHandler(async (req, res) => {
  const item = await Placement.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
  if (!item) throw new ApiError(404, 'Placement not found');
  await logAudit({ userId: req.user.id, role: req.user.role, action: 'update_placement', module: 'placements', metadata: { placementId: req.params.id } });
  res.json({ success: true, data: item });
});

const deletePlacement = asyncHandler(async (req, res) => {
  const item = await Placement.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, 'Placement not found');
  await logAudit({ userId: req.user.id, role: req.user.role, action: 'delete_placement', module: 'placements', metadata: { placementId: req.params.id } });
  res.json({ success: true, message: 'Placement deleted successfully' });
});

const listScholarships = asyncHandler(async (req, res) => {
  const items = await Scholarship.find({}).sort({ createdAt: -1 });
  res.json({ success: true, data: items });
});

const createScholarship = asyncHandler(async (req, res) => {
  const item = await Scholarship.create({ ...req.body, requestedBy: req.user.id });
  await logAudit({ userId: req.user.id, role: req.user.role, action: 'create_scholarship', module: 'scholarships', metadata: { scholarshipId: item._id } });
  res.status(201).json({ success: true, data: item });
});

const reviewScholarship = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const item = await Scholarship.findByIdAndUpdate(
    req.params.id,
    { $set: { status, reviewedBy: req.user.id } },
    { new: true }
  );

  if (!item) throw new ApiError(404, 'Scholarship not found');
  await logAudit({ userId: req.user.id, role: req.user.role, action: 'review_scholarship', module: 'scholarships', metadata: { scholarshipId: req.params.id, status } });
  res.json({ success: true, data: item });
});

const sendNotification = asyncHandler(async (req, res) => {
  const { title, message, targetRole = 'student', scheduleAt } = req.body;
  if (!title || !message) throw new ApiError(400, 'title and message are required');

  const users = targetRole === 'all' ? await User.find({}).select('_id') : [];
  const created = await sendRealtimeNotification({
    app: req.app,
    users: users.map((user) => user._id),
    title,
    message: scheduleAt ? `[Scheduled: ${new Date(scheduleAt).toISOString()}] ${message}` : message,
    type: 'system',
    role: targetRole === 'all' ? undefined : targetRole
  });

  await logAudit({ userId: req.user.id, role: req.user.role, action: 'send_notification', module: 'notifications', metadata: { count: created.length, targetRole } });

  res.status(201).json({ success: true, data: created });
});

const getNotifications = asyncHandler(async (req, res) => {
  const items = await Notification.find({}).sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, data: items });
});

const getReports = asyncHandler(async (req, res) => {
  const { type = 'attendance', format = 'json', department, courseId } = req.query;

  const reportData = {
    type,
    filters: { department: department || null, courseId: courseId || null },
    generatedAt: new Date().toISOString(),
    totals: {
      students: await User.countDocuments({ role: 'student' }),
      faculty: await User.countDocuments({ role: 'faculty' }),
      courses: await Course.countDocuments({})
    }
  };

  if (format === 'csv') {
    const rows = [
      ['metric', 'value'],
      ['students', String(reportData.totals.students)],
      ['faculty', String(reportData.totals.faculty)],
      ['courses', String(reportData.totals.courses)]
    ];
    const csv = rows.map((row) => row.join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-report.csv"`);
    return res.send(csv);
  }

  return res.json({ success: true, data: reportData });
});

const getLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(300);
  res.json({ success: true, data: logs });
});

const createSystemBackup = asyncHandler(async (req, res) => {
  const [
    users,
    students,
    courses,
    fees,
    exams,
    marks,
    attendance,
    placements,
    scholarships,
    approvals,
    notifications
  ] = await Promise.all([
    User.find({}).select('-refreshToken').lean(),
    Student.find({}).lean(),
    Course.find({}).lean(),
    Fee.find({}).lean(),
    Exam.find({}).lean(),
    Marks.find({}).lean(),
    Attendance.find({}).lean(),
    Placement.find({}).lean(),
    Scholarship.find({}).lean(),
    Approval.find({}).lean(),
    Notification.find({}).lean()
  ]);

  const payload = {
    generatedAt: new Date().toISOString(),
    collections: {
      users,
      students,
      courses,
      fees,
      exams,
      marks,
      attendance,
      placements,
      scholarships,
      approvals,
      notifications
    }
  };

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'create_system_backup',
    module: 'system',
    metadata: {
      counts: {
        users: users.length,
        students: students.length,
        courses: courses.length,
        fees: fees.length,
        exams: exams.length,
        marks: marks.length,
        attendance: attendance.length,
        placements: placements.length,
        scholarships: scholarships.length,
        approvals: approvals.length,
        notifications: notifications.length
      }
    }
  });

  res.json({ success: true, data: payload });
});

const restoreSystemBackup = asyncHandler(async (req, res) => {
  const { collections = {} } = req.body || {};

  const upsertMany = async (model, docs = []) => {
    if (!Array.isArray(docs) || docs.length === 0) return 0;

    const operations = docs
      .filter((doc) => doc && doc._id)
      .map((doc) => ({
        replaceOne: {
          filter: { _id: doc._id },
          replacement: doc,
          upsert: true
        }
      }));

    if (!operations.length) return 0;
    await model.bulkWrite(operations);
    return operations.length;
  };

  const restored = {
    users: await upsertMany(User, collections.users),
    students: await upsertMany(Student, collections.students),
    courses: await upsertMany(Course, collections.courses),
    fees: await upsertMany(Fee, collections.fees),
    exams: await upsertMany(Exam, collections.exams),
    marks: await upsertMany(Marks, collections.marks),
    attendance: await upsertMany(Attendance, collections.attendance),
    placements: await upsertMany(Placement, collections.placements),
    scholarships: await upsertMany(Scholarship, collections.scholarships),
    approvals: await upsertMany(Approval, collections.approvals),
    notifications: await upsertMany(Notification, collections.notifications)
  };

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'restore_system_backup',
    module: 'system',
    metadata: { restored }
  });

  res.json({ success: true, data: restored });
});

module.exports = {
  getDashboard,
  getUsers,
  listStudents,
  getCourseStudents,
  getAvailableStudentsByCourse,
  createStudentByAdmin,
  getUserProfile,
  updateUserRolePermissions,
  getPermissionMatrix,
  listApprovals,
  decideApproval,
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  removeEnrollment,
  createTimetableSlot,
  listTimetableSlots,
  updateTimetableSlot,
  deleteTimetableSlot,
  listAttendance,
  updateAttendance,
  bulkUpsertAttendance,
  listExams,
  createExam,
  updateExam,
  deleteExam,
  upsertResult,
  bulkUpsertResults,
  listFees,
  markFeePaid,
  listPlacements,
  createPlacement,
  updatePlacement,
  deletePlacement,
  listScholarships,
  createScholarship,
  reviewScholarship,
  sendNotification,
  getNotifications,
  getReports,
  getLogs,
  createSystemBackup,
  restoreSystemBackup
};
