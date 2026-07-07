const { sendNotification, createNotification } = require('./notificationService');

/**
 * Helper to emit notifications for common backend events
 * Usage: emitNotificationEvent(app, { event: 'exam-created', data: examData, studentIds: [...] })
 */
const emitNotificationEvent = async (app, { event, data = {}, studentIds = [], roleTarget = null, courseId = null }) => {
  const eventMap = {
    'exam-created': {
      title: '📝 New Exam Scheduled',
      message: (d) => `${d.courseName || 'Your course'} has a new exam on ${d.examDate || 'upcoming date'}`,
      type: 'exam',
      role: 'student'
    },
    'exam-updated': {
      title: '📝 Exam Details Updated',
      message: (d) => `${d.courseName || 'Your course'} exam details have been updated`,
      type: 'exam',
      role: 'student'
    },
    'exam-cancelled': {
      title: '⚠️ Exam Cancelled',
      message: (d) => `${d.courseName || 'Your course'} exam has been cancelled`,
      type: 'exam',
      role: 'student'
    },
    'assignment-created': {
      title: '📚 New Assignment',
      message: (d) => `${d.courseName || 'Your course'}: ${d.assignmentTitle || 'New assignment'} due ${d.dueDate || 'soon'}`,
      type: 'assignment',
      role: 'student'
    },
    'assignment-updated': {
      title: '📚 Assignment Updated',
      message: (d) => `${d.courseName || 'Your course'}: ${d.assignmentTitle || 'Assignment'} has been updated`,
      type: 'assignment',
      role: 'student'
    },
    'assignment-deadline-approaching': {
      title: '⏰ Assignment Deadline Approaching',
      message: (d) => `${d.courseName || 'Assignment'} is due ${d.dueDate || 'soon'}`,
      type: 'assignment',
      role: 'student'
    },
    'attendance-marked': {
      title: '✓ Attendance Marked',
      message: (d) => `Your attendance for ${d.courseName || 'class'} has been marked`,
      type: 'attendance',
      role: 'student'
    },
    'attendance-low-warning': {
      title: '⚠️ Low Attendance Warning',
      message: (d) => `Your attendance is below threshold (${d.attendancePercentage}%)`,
      type: 'attendance',
      role: 'student'
    },
    'timetable-updated': {
      title: '📅 Timetable Updated',
      message: (d) => `${d.courseName || 'Your'} class schedule has been changed`,
      type: 'timetable',
      role: 'student'
    },
    'result-published': {
      title: '📊 Results Published',
      message: (d) => `${d.courseName || 'Your course'} results are now available`,
      type: 'exam',
      role: 'student'
    },
    'fee-due': {
      title: '💳 Fee Payment Due',
      message: (d) => `Your fee of ₹${d.amount || 0} is due on ${d.dueDate || 'upcoming date'}`,
      type: 'fee',
      role: 'student'
    },
    'fee-overdue': {
      title: '⚠️ Fee Overdue',
      message: (d) => `Your fee of ₹${d.amount || 0} is overdue. Please pay immediately`,
      type: 'fee',
      role: 'student'
    },
    'scholarship-approved': {
      title: '🎉 Scholarship Approved',
      message: (d) => `Your scholarship application has been approved`,
      type: 'general',
      role: 'student'
    },
    'placement-drive': {
      title: '🎯 Placement Drive Notification',
      message: (d) => `${d.companyName || 'Company'} is conducting placement drive on ${d.date || 'upcoming date'}`,
      type: 'placement',
      role: 'student'
    },
    'course-announcement': {
      title: '📢 Course Announcement',
      message: (d) => `${d.courseName || 'Your course'}: ${d.announcement || 'New announcement'}`,
      type: 'course',
      role: 'student'
    },
    'security-alert': {
      title: '🔒 Security Alert',
      message: (d) => `${d.message || 'Unusual activity detected on your account'}`,
      type: 'security'
    },
    'system-maintenance': {
      title: '⚙️ System Maintenance',
      message: (d) => `${d.message || 'System will be under maintenance'}`,
      type: 'system'
    }
  };

  const config = eventMap[event];
  if (!config) {
    console.warn(`Unknown notification event: ${event}`);
    return null;
  }

  const title = config.title;
  const message = config.message(data);
  const type = config.type;
  const role = roleTarget || config.role;

  try {
    const result = await sendNotification({
      app,
      users: studentIds,
      title,
      message,
      type,
      role,
      dedupeWindowMs: 60000 // Don't send duplicate within 1 minute
    });

    return result;
  } catch (error) {
    console.error(`Error emitting notification for event ${event}:`, error);
    return null;
  }
};

/**
 * Notify a single user
 */
const notifyUser = async (app, userId, { title, message, type = 'general' }) => {
  try {
    return await createNotification(app, userId, message, {
      title,
      type
    });
  } catch (error) {
    console.error(`Error notifying user ${userId}:`, error);
    return null;
  }
};

/**
 * Notify all students in a course
 */
const notifyCourseStudents = async (app, courseId, { title, message, type = 'general' }) => {
  try {
    const CourseStudent = require('../models/CourseStudent');
    const studentIds = await CourseStudent.find({ courseId }).distinct('studentId');

    return await sendNotification({
      app,
      users: studentIds,
      title,
      message,
      type,
      role: 'student'
    });
  } catch (error) {
    console.error(`Error notifying course students for course ${courseId}:`, error);
    return null;
  }
};

/**
 * Notify all students in a role
 */
const notifyRole = async (app, role, { title, message, type = 'general' }) => {
  try {
    return await sendNotification({
      app,
      users: [],
      title,
      message,
      type,
      role
    });
  } catch (error) {
    console.error(`Error notifying role ${role}:`, error);
    return null;
  }
};

module.exports = {
  emitNotificationEvent,
  notifyUser,
  notifyCourseStudents,
  notifyRole
};
