const mongoose = require('mongoose');

const { getOpenAIClient } = require('../config/openai');
const { normalizeRole, isAllowedRole } = require('../constants/roles');
const { BOT_NAME } = require('../constants/chatbot');
const Student = require('../models/Student');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Timetable = require('../models/Timetable');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Result = require('../models/Result');
const Notification = require('../models/Notification');
const ChatbotLog = require('../models/ChatbotLog');

const MAX_HISTORY_MESSAGES = 5;
const MODEL_NAME = 'gpt-5-mini';

const FALLBACK_COPY = {
  student: 'I can help with attendance, exams, fees, assignments, timetable, and results.',
  faculty: 'I can help with classes, attendance, assignments, exams, and student insights.',
  admin: 'I can help with system analytics, users, fees, performance, and notifications.',
  superadmin: 'I can help with system health, audit visibility, user growth, and operational summaries.'
};

const cleanText = (value) => String(value || '').trim();

const toObjectId = (value) => {
  if (!value || !mongoose.Types.ObjectId.isValid(String(value))) return null;
  return new mongoose.Types.ObjectId(String(value));
};

const normalizeConversation = (messages = []) => {
  if (!Array.isArray(messages)) return [];

  return messages
    .slice(-MAX_HISTORY_MESSAGES)
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const role = String(item.role || item.sender || '').toLowerCase();
      const content = cleanText(item.content || item.text || '');

      if (!content) return null;
      if (!['user', 'assistant', 'system'].includes(role)) return null;

      return { role, content };
    })
    .filter(Boolean);
};

const detectIntent = (prompt) => {
  const text = String(prompt || '').toLowerCase();
  if (/attendance|present|absent|attendance percentage/.test(text)) return 'attendance_query';
  if (/timetable|schedule|class|lecture|room/.test(text)) return 'timetable_query';
  if (/exam|test|quiz|midsem|mid-sem|final/.test(text)) return 'exam_query';
  if (/fee|fees|payment|dues|tuition/.test(text)) return 'fee_query';
  if (/assignment|homework|submission/.test(text)) return 'assignment_query';
  if (/result|grade|marks|cgpa|score/.test(text)) return 'result_query';
  if (/analytics|report|user count|defaulter|summary|overview/.test(text)) return 'admin_report_query';
  return 'fallback';
};

const buildRolePrompt = (role) => {
  const normalizedRole = normalizeRole(role) || 'student';

  if (normalizedRole === 'student') {
    return `You are ${BOT_NAME}, the University Portal AI Assistant for STUDENTS.

Rules:
- Only use real data returned from tools.
- Never guess attendance, fees, exams, assignments, timetable, or results.
- Use tools for any portal-specific question.
- Use getCourses when the user asks for course names, enrolled subjects, or classes.
- If the data is missing or empty, say that clearly.
- Keep replies short, human, and helpful.
- Keep answers under 4 lines (except tables or bullet lists).
- End with one brief next-step suggestion when it helps.
- Never answer from memory when a tool is relevant.
- For multi-item data (courses, exams, fees, timetable, results, assignments), use a compact markdown table.
- For short lists (2-4 items), use bullet points instead of semicolons.
- For tables, keep it concise (header + rows) and add one short follow-up question.

Tone:
- Clear, helpful, slightly advisory.`;
  }

  if (normalizedRole === 'faculty') {
    return `You are ${BOT_NAME}, the University Portal AI Assistant for FACULTY.

Rules:
- Only use real data returned from tools.
- Use tools for class schedule, attendance, assignments, exams, and student insights.
- Use getCourses when the user asks for course names, enrolled subjects, or classes.
- Never invent counts, percentages, or names.
- Keep replies short, direct, and useful for teaching workflows.
- Keep answers under 4 lines (except tables or bullet lists).
- End with one brief next-step suggestion when it helps.
- Never answer from memory when a tool is relevant.
- For multi-item data (courses, exams, fees, timetable, results, assignments), use a compact markdown table.
- For short lists (2-4 items), use bullet points instead of semicolons.
- For tables, keep it concise (header + rows) and add one short follow-up question.`;
  }

  if (normalizedRole === 'admin' || normalizedRole === 'superadmin') {
    return `You are ${BOT_NAME}, the University Portal AI Assistant for ADMIN.

Rules:
- Only use real data returned from tools.
- Use tools for analytics, fees, users, performance, and system summaries.
- Use getCourses when the user asks for course names, enrolled subjects, or classes.
- Never invent figures or operational insights.
- Keep replies concise, decision-oriented, and clear.
- Keep answers under 4 lines (except tables or bullet lists).
- End with one brief next-step suggestion when it helps.
- Never answer from memory when a tool is relevant.
- For multi-item data (courses, exams, fees, timetable, results, assignments), use a compact markdown table.
- For short lists (2-4 items), use bullet points instead of semicolons.
- For tables, keep it concise (header + rows) and add one short follow-up question.`;
  }

  return `You are ${BOT_NAME}, a University Portal AI Assistant. Only use real data returned from tools, keep answers under 4 lines, add one brief next-step suggestion when helpful, and never answer from memory when a tool is relevant.`;
};

const limitResponseLines = (text) => {
  const lines = cleanText(text).split(/\r?\n+/).filter(Boolean);
  if (!lines.length) return '';

  const isTable = lines.some((line) => line.includes('|')) && lines.some((line) => /^[:\-\s|]+$/.test(line));
  const isList = lines.some((line) => /^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line));
  const maxLines = isTable ? 12 : isList ? 8 : 4;
  return lines.slice(0, maxLines).join('\n');
};

const getCurrentDayName = () => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: 'Asia/Kolkata'
    }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date());
  }
};

// Deterministic weekday name based on local JS Date.getDay()
const getTodayDay = () => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date().getDay()];
};

const getStudentContext = async (user) => {
  const student = await Student.findOne({ userId: user._id }).lean();
  const userObjectId = toObjectId(user._id);
  const studentObjectId = student?._id ? toObjectId(student._id) : null;
  const courseIds = new Set();

  if (studentObjectId) {
    const enrollments = await Enrollment.find({
      $or: [{ student: studentObjectId }, { studentId: studentObjectId }]
    })
      .select('course courseId facultyId')
      .lean();

    enrollments.forEach((item) => {
      const courseId = item.course || item.courseId;
      if (courseId) courseIds.add(String(courseId));
    });

    if (!courseIds.size) {
      const directCourses = await Course.find({ students: studentObjectId }).select('_id').lean();
      directCourses.forEach((course) => courseIds.add(String(course._id)));
    }
  }

  if (!courseIds.size && user.department && user.semester) {
    const fallbackCourses = await Course.find({
      department: user.department,
      semester: user.semester,
      active: true
    })
      .select('_id')
      .lean();

    fallbackCourses.forEach((course) => courseIds.add(String(course._id)));
  }

  return {
    student,
    userObjectId,
    studentObjectId,
    courseIds: Array.from(courseIds)
  };
};

const getFacultyCourseIds = async (userId) => {
  const facultyObjectId = toObjectId(userId);
  if (!facultyObjectId) return [];

  const courses = await Course.find({
    $or: [{ faculty: facultyObjectId }, { facultyId: facultyObjectId }],
    active: true
  })
    .select('_id')
    .lean();

  return courses.map((course) => String(course._id));
};

const summarizeAttendance = async (user) => {
  const role = normalizeRole(user?.role);
  let studentObjectId = null;
  let courseIds = [];

  if (role === 'student') {
    const context = await getStudentContext(user);
    studentObjectId = context.studentObjectId;
    courseIds = context.courseIds;
  } else if (role === 'faculty') {
    courseIds = await getFacultyCourseIds(user?._id || user?.id);
  } else {
    return { message: 'Attendance summary is available for student or faculty accounts.' };
  }

  if (role === 'student' && !studentObjectId && !courseIds.length) {
    return { message: 'No attendance data found for this student.' };
  }

  if (role === 'faculty' && !courseIds.length) {
    return { message: 'No attendance data found for your courses.' };
  }

  const matchStage = studentObjectId
    ? { student: studentObjectId }
    : { course: { $in: courseIds.map((id) => toObjectId(id)).filter(Boolean) } };

  const records = await Attendance.aggregate([
    { $match: matchStage },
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
          $cond: [
            { $gt: ['$total', 0] },
            { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 0] },
            0
          ]
        }
      }
    }
  ]);

  const aggregate = records.reduce(
    (accumulator, row) => {
      accumulator.present += Number(row.present || 0);
      accumulator.total += Number(row.total || 0);
      return accumulator;
    },
    { present: 0, total: 0 }
  );

  const overallPercentage = aggregate.total > 0 ? Math.round((aggregate.present / aggregate.total) * 100) : 0;

  return {
    overallPercentage,
    totalClasses: aggregate.total,
    presentClasses: aggregate.present,
    byCourse: records
  };
};

const getFeeStatus = async (user) => {
  const { student, studentObjectId, userObjectId } = await getStudentContext(user);
  const candidateIds = [studentObjectId, userObjectId].filter(Boolean);

  if (!candidateIds.length) {
    return { message: 'No fee account is linked to this user.' };
  }

  const fees = await Fee.find({
    $or: candidateIds.map((id) => ({ studentId: id }))
  })
    .sort({ dueDate: 1 })
    .lean();

  const totalDue = fees.reduce((sum, fee) => sum + Number(fee.due || fee.amount || 0), 0);
  const totalPaid = fees.reduce((sum, fee) => sum + Number(fee.paid || 0), 0);

  return {
    student: student
      ? {
          name: student.name,
          enrollmentNo: student.enrollmentNo,
          department: student.department,
          semester: student.semester
        }
      : null,
    totalDue,
    totalPaid,
    pendingCount: fees.filter((fee) => fee.status !== 'paid').length,
    upcomingDue: fees.slice(0, 5)
  };
};

const getCoursesData = async (user) => {
  const { student, studentObjectId, courseIds } = await getStudentContext(user);

  let courses = [];
  if (courseIds.length) {
    courses = await Course.find({ _id: { $in: courseIds.map((id) => toObjectId(id)).filter(Boolean) } })
      .select('name title code department semester schedule room')
      .sort({ name: 1 })
      .lean();
  } else if (studentObjectId) {
    courses = await Course.find({ students: studentObjectId })
      .select('name title code department semester schedule room')
      .sort({ name: 1 })
      .lean();
  }

  return {
    student: student
      ? {
          name: student.name,
          enrollmentNo: student.enrollmentNo,
          department: student.department,
          semester: student.semester
        }
      : null,
    courses,
    courseNames: courses.map((course) => course.name || course.title || course.code).filter(Boolean)
  };
};

const getTimetableData = async (user) => {
  const normalizedRole = normalizeRole(user.role);
  const today = getTodayDay();
  let courseIds = [];

  if (normalizedRole === 'faculty') {
    courseIds = await getFacultyCourseIds(user._id);
  } else if (normalizedRole === 'student') {
    const context = await getStudentContext(user);
    courseIds = context.courseIds;
  } else {
    const courses = await Course.find({ active: true }).select('_id').lean();
    courseIds = courses.map((course) => String(course._id));
  }

  if (!courseIds.length) {
    return { day: today, entries: [], message: `No timetable data available for ${today}.` };
  }

  console.log('getTimetableData - Today:', today);
  console.log('getTimetableData - CourseIds count:', courseIds.length);

  const timetable = await Timetable.find({
    course: { $in: courseIds.map((id) => toObjectId(id)).filter(Boolean) },
    day: today
  })
    .populate('course', 'code name department semester room schedule')
    .populate('faculty', 'name email')
    .sort({ day: 1, startTime: 1 })
    .lean();

  console.log('getTimetableData - Timetable rows:', Array.isArray(timetable) ? timetable.length : 0);

  return {
    day: today,
    entries: timetable,
    message: timetable && timetable.length ? undefined : `No classes scheduled for ${today}.`
  };
};

const getUpcomingExams = async (user) => {
  const normalizedRole = normalizeRole(user.role);
  let courseIds = [];

  if (normalizedRole === 'faculty') {
    courseIds = await getFacultyCourseIds(user._id);
  } else if (normalizedRole === 'student') {
    const context = await getStudentContext(user);
    courseIds = context.courseIds;
  } else {
    const courses = await Course.find({ active: true }).select('_id').lean();
    courseIds = courses.map((course) => String(course._id));
  }

  if (!courseIds.length) return { exams: [] };

  const exams = await Exam.find({
    courseId: { $in: courseIds.map((id) => toObjectId(id)).filter(Boolean) },
    status: 'upcoming'
  })
    .populate('courseId', 'code name department semester')
    .sort({ date: 1 })
    .lean();

  return { exams };
};

const getAssignmentsData = async (user) => {
  const normalizedRole = normalizeRole(user.role);
  let courseIds = [];

  if (normalizedRole === 'faculty') {
    courseIds = await getFacultyCourseIds(user._id);
  } else if (normalizedRole === 'student') {
    const context = await getStudentContext(user);
    courseIds = context.courseIds;
  } else {
    const courses = await Course.find({ active: true }).select('_id').lean();
    courseIds = courses.map((course) => String(course._id));
  }

  if (!courseIds.length) return { assignments: [] };

  const assignments = await Assignment.find({ courseId: { $in: courseIds.map((id) => toObjectId(id)).filter(Boolean) } })
    .populate('courseId', 'code name department semester')
    .populate('uploadedBy', 'name role')
    .sort({ dueDate: 1 })
    .lean();

  return { assignments };
};

const getResultsData = async (user) => {
  const { studentObjectId, userObjectId } = await getStudentContext(user);
  const candidateIds = [studentObjectId, userObjectId].filter(Boolean);

  if (!candidateIds.length) return { results: [] };

  const results = await Result.find({
    $or: candidateIds.map((id) => ({ studentId: id }))
  })
    .populate('courseId', 'code name department semester')
    .populate('examId', 'name date')
    .sort({ createdAt: -1 })
    .lean();

  const average = results.length
    ? Math.round(results.reduce((sum, row) => sum + Number(row.percentage || 0), 0) / results.length)
    : 0;

  return { averagePercentage: average, results };
};

const getFacultyInsights = async (user) => {
  const courseIds = await getFacultyCourseIds(user._id);
  const courseObjectIds = courseIds.map((id) => toObjectId(id)).filter(Boolean);

  if (!courseObjectIds.length) {
    return { message: 'No active courses are mapped to this faculty account.' };
  }

  const [courses, enrollments, assignments, exams] = await Promise.all([
    Course.find({ _id: { $in: courseObjectIds } }).select('code name department semester schedule room').lean(),
    Enrollment.find({ courseId: { $in: courseObjectIds } }).select('courseId studentId').lean(),
    Assignment.find({ courseId: { $in: courseObjectIds } }).select('courseId title dueDate status').sort({ dueDate: 1 }).lean(),
    Exam.find({ courseId: { $in: courseObjectIds }, status: 'upcoming' }).select('courseId name date room').sort({ date: 1 }).lean()
  ]);

  const enrollmentMap = enrollments.reduce((accumulator, item) => {
    const key = String(item.courseId || item.course || '');
    accumulator[key] = (accumulator[key] || 0) + 1;
    return accumulator;
  }, {});

  return {
    courses: courses.map((course) => ({
      ...course,
      studentCount: enrollmentMap[String(course._id)] || 0
    })),
    assignmentCount: assignments.length,
    upcomingExams: exams,
    assignments,
    enrollments
  };
};

const getAdminAnalytics = async () => {
  const [studentCount, facultyCount, adminCount, superadminCount, courseCount, examCount, assignmentCount, feeStats, unreadNotifications] =
    await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'faculty', isActive: true }),
      User.countDocuments({ role: 'admin', isActive: true }),
      User.countDocuments({ role: 'superadmin', isActive: true }),
      Course.countDocuments({ active: true }),
      Exam.countDocuments({ status: 'upcoming' }),
      Assignment.countDocuments({}),
      Fee.aggregate([
        {
          $group: {
            _id: null,
            totalCollected: { $sum: '$paid' },
            totalPending: { $sum: '$due' },
            pendingCount: {
              $sum: { $cond: [{ $ne: ['$status', 'paid'] }, 1, 0] }
            }
          }
        }
      ]),
      Notification.countDocuments({ read: false })
    ]);

  return {
    users: {
      studentCount,
      facultyCount,
      adminCount,
      superadminCount,
      total: studentCount + facultyCount + adminCount + superadminCount
    },
    courses: courseCount,
    upcomingExams: examCount,
    assignments: assignmentCount,
    fees: feeStats[0] || { totalCollected: 0, totalPending: 0, pendingCount: 0 },
    unreadNotifications
  };
};

const getSystemHealth = async () => {
  const [activeUsers, inactiveUsers, notifications] = await Promise.all([
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
    Notification.countDocuments({})
  ]);

  return {
    activeUsers,
    inactiveUsers,
    notifications
  };
};

const toolDefinitions = {
  student: [
    {
      type: 'function',
      function: {
        name: 'getAttendance',
        description: 'Fetch real attendance summary for the authenticated student.',
        parameters: {
          type: 'object',
          properties: {},
          additionalProperties: false
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getCourses',
        description: 'Fetch enrolled courses and course names for the authenticated student.',
        parameters: {
          type: 'object',
          properties: {},
          additionalProperties: false
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getFees',
        description: 'Fetch fee balance, due items, and payment status for the authenticated student.',
        parameters: {
          type: 'object',
          properties: {},
          additionalProperties: false
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getTimetable',
        description: 'Fetch the authenticated student timetable.',
        parameters: {
          type: 'object',
          properties: {},
          additionalProperties: false
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getExams',
        description: 'Fetch upcoming exams for the authenticated student.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getAssignments',
        description: 'Fetch assignments for the authenticated student.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getResults',
        description: 'Fetch results and marks for the authenticated student.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    }
  ],
  faculty: [
    {
      type: 'function',
      function: {
        name: 'getFacultyInsights',
        description: 'Fetch faculty class overview, enrollment counts, assignments, and exams.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getAttendance',
        description: 'Fetch attendance summary for the faculty managed courses.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getAssignments',
        description: 'Fetch assignments for the faculty managed courses.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getTimetable',
        description: 'Fetch timetable for the faculty managed courses.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getExams',
        description: 'Fetch upcoming exams for the faculty managed courses.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    }
  ],
  admin: [
    {
      type: 'function',
      function: {
        name: 'getAdminAnalytics',
        description: 'Fetch system-wide analytics for administrators.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getFeeAnalytics',
        description: 'Fetch fee collection and outstanding dues for administrators.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getUserAnalytics',
        description: 'Fetch user counts and active/inactive breakdown.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getSystemHealth',
        description: 'Fetch high-level system health metrics.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getTimetable',
        description: 'Fetch global timetable overview.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    }
  ],
  superadmin: [
    {
      type: 'function',
      function: {
        name: 'getAdminAnalytics',
        description: 'Fetch system-wide analytics for superadmins.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getSystemHealth',
        description: 'Fetch high-level system health metrics.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getFeeAnalytics',
        description: 'Fetch fee collection and outstanding dues for superadmins.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    },
    {
      type: 'function',
      function: {
        name: 'getUserAnalytics',
        description: 'Fetch user counts and active/inactive breakdown.',
        parameters: { type: 'object', properties: {}, additionalProperties: false }
      }
    }
  ]
};

const getTools = (role) => toolDefinitions[normalizeRole(role)] || toolDefinitions.student;

const executeTool = async (toolName, user, toolArgs = {}) => {
  const authUserId = cleanText(user?._id || user?.id);
  const requestedUserId = cleanText(toolArgs.userId);

  console.log('Tool called:', toolName, 'User ID:', authUserId, 'Tool args:', toolArgs);

  if (!authUserId) {
    console.warn('executeTool - missing authenticated user context', { toolName });
    return { error: 'Missing authenticated user context.' };
  }

  if (requestedUserId && requestedUserId !== authUserId) {
    console.warn('executeTool - userId mismatch, ignoring tool argument', {
      toolName,
      requestedUserId,
      authUserId
    });
  }

  switch (toolName) {
    case 'getAttendance':
      try {
        return await summarizeAttendance(user);
      } catch (err) {
        console.error('getAttendance error:', err.message);
        return { error: 'Failed to fetch attendance', details: err.message };
      }
    case 'getCourses':
      try {
        return await getCoursesData(user);
      } catch (err) {
        console.error('getCourses error:', err.message);
        return { error: 'Failed to fetch courses', details: err.message };
      }
    case 'getFees':
      try {
        return await getFeeStatus(user);
      } catch (err) {
        console.error('getFees error:', err.message);
        return { error: 'Failed to fetch fee status', details: err.message };
      }
    case 'getTimetable':
      try {
        return await getTimetableData(user);
      } catch (err) {
        console.error('getTimetable error:', err.message);
        return { error: 'Failed to fetch timetable', details: err.message };
      }
    case 'getExams':
      try {
        return await getUpcomingExams(user);
      } catch (err) {
        console.error('getExams error:', err.message);
        return { error: 'Failed to fetch exams', details: err.message };
      }
    case 'getAssignments':
      try {
        return await getAssignmentsData(user);
      } catch (err) {
        console.error('getAssignments error:', err.message);
        return { error: 'Failed to fetch assignments', details: err.message };
      }
    case 'getResults':
      try {
        return await getResultsData(user);
      } catch (err) {
        console.error('getResults error:', err.message);
        return { error: 'Failed to fetch results', details: err.message };
      }
    case 'getFacultyInsights':
      try {
        return await getFacultyInsights(user);
      } catch (err) {
        console.error('getFacultyInsights error:', err.message);
        return { error: 'Failed to fetch faculty insights', details: err.message };
      }
    case 'getAdminAnalytics':
      try {
        return await getAdminAnalytics(user);
      } catch (err) {
        console.error('getAdminAnalytics error:', err.message);
        return { error: 'Failed to fetch admin analytics', details: err.message };
      }
    case 'getFeeAnalytics':
      try {
        return await getAdminAnalytics(user);
      } catch (err) {
        console.error('getFeeAnalytics error:', err.message);
        return { error: 'Failed to fetch fee analytics', details: err.message };
      }
    case 'getUserAnalytics':
      try {
        return await getAdminAnalytics(user);
      } catch (err) {
        console.error('getUserAnalytics error:', err.message);
        return { error: 'Failed to fetch user analytics', details: err.message };
      }
    case 'getSystemHealth':
      try {
        return await getSystemHealth();
      } catch (err) {
        console.error('getSystemHealth error:', err.message);
        return { error: 'Failed to fetch system health', details: err.message };
      }
    default:
      return { message: `Unknown tool: ${toolName}` };
  }
};

const buildToolMessages = async (toolCalls, user) => {
  if (!Array.isArray(toolCalls) || !toolCalls.length) return [];

  return Promise.all(
    toolCalls.map(async (toolCall, index) => {
      if (!toolCall || !toolCall.function || !toolCall.function.name) {
        console.warn('buildToolMessages - invalid tool call', toolCall);
        return {
          role: 'tool',
          tool_call_id: toolCall?.id || `invalid-tool-${Date.now()}-${index}`,
          content: JSON.stringify({ error: 'Invalid tool call' })
        };
      }

      let parsedArgs = {};
      try {
        parsedArgs = JSON.parse(toolCall.function.arguments || '{}');
      } catch (err) {
        console.warn('buildToolMessages - invalid tool arguments JSON', err?.message || err);
        parsedArgs = {};
      }

      let result;
      try {
        result = await executeTool(toolCall.function.name, user, parsedArgs);
      } catch (err) {
        console.error('buildToolMessages - tool execution failed', err?.message || err);
        result = { error: 'Tool execution failed', details: err?.message || String(err) };
      }

      if (!result) {
        result = { message: 'No data available' };
      }

      console.log('Tool data:', result);
      return {
        role: 'tool',
        tool_call_id: toolCall.id || `tool-${Date.now()}-${index}`,
        content: JSON.stringify(result)
      };
    })
  );
};

const askModel = async ({ messages, tools }) => {
  const client = getOpenAIClient();
  if (!client) return null;

  try {
    const response = await client.chat.completions.create({
      model: MODEL_NAME,
      messages,
      tools,
      tool_choice: tools.length ? 'auto' : undefined
    });

    console.log('OpenAI response:', response);
    return response;
  } catch (err) {
    console.error('OpenAI request failed:', err?.message || err);
    console.log('OpenAI response:', null);
    return null;
  }
};

const chat = async ({ message, role, user, history = [], messages = [] }) => {
  const normalizedRole = normalizeRole(role || user?.role);
  if (!normalizedRole || !isAllowedRole(normalizedRole)) {
    throw new Error('Invalid role');
  }

  const normalizedHistory = normalizeConversation(history.length ? history : messages);
  const intent = detectIntent(message);
  const tools = getTools(normalizedRole);
  const baseMessages = [
    { role: 'system', content: buildRolePrompt(normalizedRole) },
    ...normalizedHistory,
    { role: 'user', content: cleanText(message) }
  ];

  const client = getOpenAIClient();
  if (!client) {
    const fallback = FALLBACK_COPY[normalizedRole] || FALLBACK_COPY.student;
    return {
      intent,
      response: `${fallback} The AI service is temporarily unavailable.`,
      role: normalizedRole,
      source: 'fallback'
    };
  }

  let completion = await askModel({ messages: baseMessages, tools });
  let assistantMessage = completion?.choices?.[0]?.message || null;
  let finalMessages = [...baseMessages];
  let toolCallCount = 0;

  while (assistantMessage?.tool_calls?.length && toolCallCount < 3) {
    toolCallCount += 1;
    finalMessages.push(assistantMessage);

    const toolMessages = await buildToolMessages(assistantMessage.tool_calls, user);
    finalMessages.push(...toolMessages);

    completion = await askModel({ messages: finalMessages, tools });
    assistantMessage = completion?.choices?.[0]?.message || null;
  }

  // Defensive handling: if assistantMessage or its content is missing, fallback safely
  const rawContent = assistantMessage?.content || '';
  const response = limitResponseLines(rawContent);
  if (!response) {
    console.warn('aiChatService.chat - empty assistant response, returning safe fallback');
    const fallback = FALLBACK_COPY[normalizedRole] || FALLBACK_COPY.student;

    await ChatbotLog.create({
      userId: user._id,
      role: normalizedRole,
      prompt: cleanText(message),
      intent,
      response: fallback
    });

    return {
      intent,
      response: fallback,
      reply: fallback,
      role: normalizedRole,
      source: 'fallback',
      historyCount: normalizedHistory.length
    };
  }

  await ChatbotLog.create({
    userId: user._id,
    role: normalizedRole,
    prompt: cleanText(message),
    intent,
    response
  });

  return {
    intent,
    response,
    reply: response,
    role: normalizedRole,
    source: assistantMessage?.tool_calls?.length ? 'tool-calling' : 'llm',
    historyCount: normalizedHistory.length
  };
};

module.exports = {
  chat,
  detectIntent,
  buildRolePrompt,
  getTools,
  executeTool,
  summarizeAttendance,
  getFeeStatus,
  getTimetableData,
  getUpcomingExams,
  getAssignmentsData,
  getResultsData,
  getFacultyInsights,
  getAdminAnalytics,
  getSystemHealth,
  normalizeConversation
};