const studentDashboardController = require('./studentDashboardController');
const studentAttendanceController = require('./studentAttendanceController');
const studentTimetableController = require('./studentTimetableController');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const Course = require('../models/Course');
const { registerByRole } = require('../services/roleRegistrationService');
const { getStudentFees } = require('../services/studentFinanceService');
const { getStudentExams } = require('../services/studentExamService');
const { getMyResults } = require('../services/resultSyncService');

const getStudentDashboard = (req, res, next) => studentDashboardController.getDashboard(req, res, next);
const getAttendance = (req, res, next) => studentAttendanceController.getAttendance(req, res, next);
const getTimetable = (req, res, next) => studentTimetableController.getTimetable(req, res, next);
const getStudentFeesController = asyncHandler(async (req, res) => {
  const data = await getStudentFees(req.user);
  res.json({ success: true, data });
});

const getStudentExamsController = asyncHandler(async (req, res) => {
  const data = await getStudentExams(req.user);
  res.json({ success: true, data });
});

const getStudentResultsController = asyncHandler(async (req, res) => {
  const data = await getMyResults({ actor: req.user });
  res.json({ success: true, data });
});

const loadStudentCoursesByProfile = async (userId) => {
  const student = await User.findById(userId).select('_id department semester').lean();
  if (!student) {
    return { student: null, rawCourses: [], courses: [] };
  }

  const rawCount = await Course.countDocuments({});

  const department = student.department ? String(student.department).trim().toUpperCase() : '';
  const semester = Number(student.semester);

  console.log('Student:', {
    department: student.department,
    semester: student.semester
  });
  console.log('Courses fetched (raw):', rawCount);

  if (!department || !Number.isInteger(semester) || semester < 1) {
    return { student, rawCourses: [], courses: [], department, semester, isProfileIncomplete: true };
  }

  let rawCourses = await Course.find({
    department,
    semester,
    active: true
  })
    .populate('facultyId', 'name email')
    .sort({ code: 1 })
    .lean();

  let warning;
  if (!rawCourses.length) {
    console.warn('No matching courses. Showing fallback.');
    rawCourses = await Course.find({
      department,
      active: true
    })
      .populate('facultyId', 'name email')
      .sort({ code: 1 })
      .lean();
    warning = 'Semester mismatch fallback applied';
  }

  const courses = rawCourses.map((course) => ({
    id: String(course._id),
    _id: course._id,
    name: course.name || course.title || 'Unknown Course',
    title: course.title || course.name || 'Unknown Course',
    code: course.code,
    department: course.department,
    semester: Number(course.semester),
    credits: Number(course.credits || 0),
    faculty: course.facultyId?.name || null,
    facultyId: course.facultyId || null,
    schedule: course.schedule,
    room: course.room,
    active: Boolean(course.active)
  }));

  console.log('Courses Found:', courses.length);

  return { student, rawCourses, courses, department, semester, warning, isProfileIncomplete: false };
};

const getStudentCourses = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const {
    student,
    courses,
    warning,
    isProfileIncomplete
  } = await loadStudentCoursesByProfile(userId);

  console.log('Role:', req.user.role);
  console.log('Courses returned:', courses.length);

  if (!student) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (isProfileIncomplete) {
    return res.status(400).json({
      success: false,
      message: 'Student profile incomplete (department/semester missing)'
    });
  }

  if (!courses.length) {
    return res.json({ success: true, data: [], courses: [], message: 'No courses available for this student' });
  }

  return res.json({ success: true, data: courses, courses, warning });
});

const getEnrolledCourses = asyncHandler(async (req, res) => {
  const {
    student,
    courses,
    warning,
    isProfileIncomplete
  } = await loadStudentCoursesByProfile(req.user.id);

  console.log('Role:', req.user.role);
  console.log('Courses returned:', courses.length);

  if (!student) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (isProfileIncomplete) {
    return res.status(400).json({
      success: false,
      message: 'Student profile incomplete (department/semester missing)'
    });
  }

  if (!courses.length) {
    return res.json({ success: true, data: [], courses: [], message: 'No courses available for this student' });
  }

  return res.json({ success: true, data: courses, courses, warning });
});

const registerStudent = asyncHandler(async (req, res) => {
  const user = await registerByRole(req.body, 'student');

  res.status(201).json({
    success: true,
    message: 'Student registered successfully',
    data: { user }
  });
});

module.exports = {
  registerStudent,
  // Canonical names for student API module.
  getStudentDashboard,
  getEnrolledCourses,
  getStudentCourses,
  getStudentFees: getStudentFeesController,
  getStudentExams: getStudentExamsController,
  getStudentResults: getStudentResultsController,
  // Backward-compatible aliases used in existing route files.
  dashboard: getStudentDashboard,
  getFees: getStudentFeesController,
  getExams: getStudentExamsController,
  getResults: getStudentResultsController,
  getAttendance,
  getTimetable
};
