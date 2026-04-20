const Course = require('../models/Course');
const Student = require('../models/Student');
const CourseStudent = require('../models/CourseStudent');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const CourseMaterial = require('../models/CourseMaterial');
const ApiError = require('../utils/ApiError');
const { logAudit } = require('../utils/audit');
const { createBulkNotifications } = require('./notificationService');

const assertCourseAccess = async (courseId, actor) => {
  const filter = { _id: courseId };
  if (actor.role === 'faculty') {
    filter.facultyId = actor.id;
  }

  const course = await Course.findOne(filter);
  if (!course) {
    throw new ApiError(404, 'Course not found or access denied');
  }

  return course;
};

const getEnrolledStudentUserIds = async (courseId) => {
  const enrollments = await CourseStudent.find({ courseId }).select('studentId');
  if (enrollments.length === 0) return [];

  const studentIds = enrollments.map((row) => row.studentId);
  const students = await Student.find({ _id: { $in: studentIds } }).select('userId');
  return students.map((student) => String(student.userId));
};

const updateCourse = async ({ actor, courseId, payload, app }) => {
  const course = await assertCourseAccess(courseId, actor);

  const updated = await Course.findByIdAndUpdate(
    course._id,
    {
      $set: {
        ...(payload.name ? { name: payload.name, title: payload.name } : {}),
        ...(payload.title ? { title: payload.title, name: payload.title } : {}),
        ...(payload.code ? { code: payload.code } : {}),
        ...(payload.credits ? { credits: payload.credits } : {}),
        ...(payload.schedule ? { schedule: payload.schedule } : {}),
        ...(payload.room ? { room: payload.room } : {}),
        ...(payload.facultyId ? { facultyId: payload.facultyId } : {})
      }
    },
    { new: true }
  );

  const studentUserIds = await getEnrolledStudentUserIds(updated._id);
  await createBulkNotifications(app, studentUserIds, `Course ${updated.code} has been updated by faculty.`, {
    title: 'Course Updated',
    type: 'system'
  });

  await logAudit({
    userId: actor.id,
    role: actor.role,
    action: 'update_course',
    module: 'courses',
    metadata: { courseId: String(updated._id), notifiedStudents: studentUserIds.length }
  });

  return updated;
};

const getEnrolledCourses = async ({ actor }) => {
  const student = await Student.findOne({ $or: [{ userId: actor.id }, { user: actor.id }] });
  if (!student) {
    throw new ApiError(404, 'Student profile not found');
  }

  const enrollments = await Enrollment.find({
    $or: [
      { student: student._id },
      { studentId: student._id }
    ]
  }).select('course courseId').lean();
  const courseIds = enrollments.map((row) => row.course || row.courseId).filter(Boolean);

  const courses = await Course.find({ _id: { $in: courseIds }, active: true }).sort({ code: 1 });
  return courses;
};

const createAssignment = async ({ actor, courseId, payload, fileUrl }) => {
  if (!payload.title || !payload.dueDate) {
    throw new ApiError(400, 'title and dueDate are required');
  }

  const course = await assertCourseAccess(courseId, actor);

  const assignment = await Assignment.create({
    courseId: course._id,
    title: payload.title,
    description: payload.description || '',
    dueDate: payload.dueDate,
    uploadedBy: actor.id,
    fileUrl,
    status: 'pending'
  });

  return assignment;
};

const getAssignments = async ({ actor, courseId }) => {
  if (actor.role === 'student') {
    const student = await Student.findOne({ userId: actor.id });
    if (!student) throw new ApiError(404, 'Student profile not found');

    const enrollment = await CourseStudent.findOne({ courseId, studentId: student._id });
    if (!enrollment) throw new ApiError(403, 'You are not enrolled in this course');
  } else {
    await assertCourseAccess(courseId, actor);
  }

  return Assignment.find({ courseId }).sort({ dueDate: 1 });
};

const createMaterial = async ({ actor, courseId, payload, fileUrl }) => {
  if (!payload.title) {
    throw new ApiError(400, 'title is required');
  }

  const course = await assertCourseAccess(courseId, actor);
  const material = await CourseMaterial.create({
    courseId: course._id,
    title: payload.title,
    type: payload.type || 'document',
    fileUrl,
    uploadedBy: actor.id
  });

  return material;
};

const getMaterials = async ({ actor, courseId }) => {
  if (actor.role === 'student') {
    const student = await Student.findOne({ userId: actor.id });
    if (!student) throw new ApiError(404, 'Student profile not found');

    const enrollment = await CourseStudent.findOne({ courseId, studentId: student._id });
    if (!enrollment) throw new ApiError(403, 'You are not enrolled in this course');
  } else {
    await assertCourseAccess(courseId, actor);
  }

  return CourseMaterial.find({ courseId }).sort({ createdAt: -1 });
};

module.exports = {
  assertCourseAccess,
  updateCourse,
  getEnrolledCourses,
  createAssignment,
  getAssignments,
  createMaterial,
  getMaterials
};
