const Result = require('../models/Result');
const Student = require('../models/Student');
const Course = require('../models/Course');
const ApiError = require('../utils/ApiError');
const { logAudit } = require('../utils/audit');
const { createNotification } = require('./notificationService');

let indexesPrepared = false;

const calculateGrade = (percentage) => {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  return 'F';
};

const validateCourseAccess = async ({ actor, courseId }) => {
  const filter = { _id: courseId };
  if (actor.role === 'faculty') {
    filter.facultyId = actor.id;
  }

  const course = await Course.findOne(filter);
  if (!course) {
    throw new ApiError(403, 'You can only upload results for assigned courses');
  }

  return course;
};

const ensureResultIndexes = async () => {
  if (indexesPrepared) return;
  indexesPrepared = true;

  try {
    await Result.collection.dropIndex('studentId_1_courseId_1_examId_1');
  } catch (error) {
    const ignorable = error?.codeName === 'IndexNotFound' || /index not found/i.test(String(error?.message || ''));
    if (!ignorable) {
      throw error;
    }
  }

  // Legacy databases may still carry an unconditional unique index on studentId+examId.
  // With examId=null for normal result entries, that index allows only one result per student.
  try {
    const indexes = await Result.collection.indexes();
    const legacyStudentExamUnique = indexes.find((index) => (
      index?.unique === true
      && index?.key
      && index.key.studentId === 1
      && index.key.examId === 1
      && !index.partialFilterExpression
    ));

    if (legacyStudentExamUnique?.name) {
      await Result.collection.dropIndex(legacyStudentExamUnique.name);
    }
  } catch (error) {
    const ignorable = error?.codeName === 'IndexNotFound' || /index not found/i.test(String(error?.message || ''));
    if (!ignorable) {
      throw error;
    }
  }
};

const mapMongoWriteError = (error) => {
  if (error?.code === 11000) {
    return new ApiError(409, 'Duplicate result already exists for this student and course exam type');
  }
  return error;
};

const toNumber = (value, fallback = 0) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

const computeResultStats = ({ marksObtained, totalMarks }) => {
  const safeTotal = Math.max(toNumber(totalMarks, 100), 1);
  const safeObtained = Math.max(toNumber(marksObtained, 0), 0);
  const percentage = Math.round((safeObtained / safeTotal) * 100);
  const grade = calculateGrade(percentage);
  return {
    marksObtained: safeObtained,
    totalMarks: safeTotal,
    percentage,
    grade
  };
};

const normalizePayload = (payload = {}) => {
  const studentId = payload.studentId || payload.student;
  const courseId = payload.courseId || payload.course;
  const examType = String(payload.examType || '').trim();
  const marksObtained = payload.marksObtained ?? payload.obtainedMarks ?? payload.marks;
  const totalMarks = payload.totalMarks ?? payload.total ?? 100;

  return {
    studentId,
    courseId,
    examType,
    examId: payload.examId || null,
    ...computeResultStats({ marksObtained, totalMarks })
  };
};

const ensureResultInput = ({ studentId, courseId, examType, marksObtained, totalMarks }) => {
  if (!studentId || !courseId || !examType) {
    throw new ApiError(400, 'studentId, courseId and examType are required');
  }

  if (!Number.isFinite(marksObtained) || !Number.isFinite(totalMarks)) {
    throw new ApiError(400, 'marksObtained and totalMarks must be valid numbers');
  }
};

const buildResultWriteSet = ({ studentId, courseId, examType, examId, marksObtained, totalMarks, percentage, grade }) => ({
  student: studentId,
  studentId,
  course: courseId,
  courseId,
  examType,
  examId: examId || null,
  marksObtained,
  obtainedMarks: marksObtained,
  marks: marksObtained,
  totalMarks,
  percentage,
  grade,
  approved: true
});

const populateResultDetails = (query) => query
  .populate({ path: 'student', select: 'name enrollmentNo department semester userId', populate: { path: 'userId', select: 'name email' } })
  .populate({ path: 'studentId', select: 'name enrollmentNo department semester userId', populate: { path: 'userId', select: 'name email' } })
  .populate('course', 'code name title department semester')
  .populate('courseId', 'code name title department semester');

const createFacultyResult = async ({ actor, payload, app }) => {
  await ensureResultIndexes();
  const normalized = normalizePayload(payload);
  ensureResultInput(normalized);
  await validateCourseAccess({ actor, courseId: normalized.courseId });

  const existing = await Result.findOne({
    $or: [
      { student: normalized.studentId, course: normalized.courseId, examType: normalized.examType },
      { studentId: normalized.studentId, courseId: normalized.courseId, examType: normalized.examType }
    ]
  }).select('_id');

  let persisted;
  try {
    if (existing?._id) {
      persisted = await Result.findByIdAndUpdate(existing._id, { $set: buildResultWriteSet(normalized) }, { new: true });
    } else {
      persisted = await Result.create(buildResultWriteSet(normalized));
    }
  } catch (error) {
    throw mapMongoWriteError(error);
  }
  const result = await populateResultDetails(Result.findById(persisted._id));

  const student = await Student.findById(normalized.studentId).select('userId');
  if (student?.userId) {
    await createNotification(app, student.userId, `Result published for ${normalized.examType}. Grade: ${normalized.grade}.`, {
      title: 'Result Published',
      type: 'exam'
    });
  }

  await logAudit({
    userId: actor.id,
    role: actor.role,
    action: 'create_result',
    module: 'results',
    metadata: {
      resultId: String(persisted._id),
      studentId: String(normalized.studentId),
      courseId: String(normalized.courseId),
      examType: normalized.examType,
      percentage: normalized.percentage,
      grade: normalized.grade,
      mode: existing?._id ? 'updated_existing' : 'created_new'
    }
  });

  return result;
};

const listFacultyResults = async ({ actor, query = {} }) => {
  const filter = {};
  if (query.courseId) {
    filter.$or = [
      { course: query.courseId },
      { courseId: query.courseId }
    ];
  }

  if (actor.role === 'faculty') {
    const managed = await Course.find({ facultyId: actor.id }).select('_id').lean();
    const managedIds = managed.map((item) => item._id);
    const accessFilter = { $or: [{ course: { $in: managedIds } }, { courseId: { $in: managedIds } }] };
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, accessFilter];
      delete filter.$or;
    } else {
      Object.assign(filter, accessFilter);
    }
  }

  return populateResultDetails(Result.find(filter).sort({ createdAt: -1 }));
};

const updateFacultyResult = async ({ actor, resultId, payload }) => {
  await ensureResultIndexes();
  const result = await Result.findById(resultId);
  if (!result) {
    throw new ApiError(404, 'Result not found');
  }

  const nextCourseId = payload.courseId || payload.course || result.course || result.courseId;
  await validateCourseAccess({ actor, courseId: nextCourseId });

  const merged = normalizePayload({
    studentId: payload.studentId || payload.student || result.student || result.studentId,
    courseId: nextCourseId,
    examType: payload.examType || result.examType,
    marksObtained: payload.marksObtained ?? payload.obtainedMarks ?? payload.marks ?? result.marksObtained ?? result.obtainedMarks,
    totalMarks: payload.totalMarks ?? payload.total ?? result.totalMarks,
    examId: payload.examId === undefined ? result.examId : payload.examId
  });
  ensureResultInput(merged);

  const duplicate = await Result.findOne({
    _id: { $ne: resultId },
    $or: [
      { student: merged.studentId, course: merged.courseId, examType: merged.examType },
      { studentId: merged.studentId, courseId: merged.courseId, examType: merged.examType }
    ]
  });
  if (duplicate) {
    throw new ApiError(409, 'Another result with the same student, course and examType already exists');
  }

  try {
    await Result.findByIdAndUpdate(resultId, { $set: buildResultWriteSet(merged) });
  } catch (error) {
    throw mapMongoWriteError(error);
  }
  return populateResultDetails(Result.findById(resultId));
};

const deleteFacultyResult = async ({ actor, resultId }) => {
  const result = await Result.findById(resultId);
  if (!result) {
    throw new ApiError(404, 'Result not found');
  }

  await validateCourseAccess({ actor, courseId: result.course || result.courseId });
  await Result.findByIdAndDelete(resultId);

  await logAudit({
    userId: actor.id,
    role: actor.role,
    action: 'delete_result',
    module: 'results',
    metadata: { resultId: String(resultId) }
  });

  return { deleted: true };
};

const uploadResult = async ({ actor, payload, app }) => {
  await ensureResultIndexes();
  const normalized = normalizePayload({
    ...payload,
    examType: payload.examType || 'General',
    marksObtained: payload.marks ?? payload.marksObtained ?? payload.obtainedMarks,
    totalMarks: payload.total ?? payload.totalMarks ?? 100
  });
  ensureResultInput(normalized);
  await validateCourseAccess({ actor, courseId: normalized.courseId });

  let result;
  try {
    result = await Result.findOneAndUpdate(
      {
        student: normalized.studentId,
        course: normalized.courseId,
        examType: normalized.examType
      },
      {
        $set: buildResultWriteSet(normalized)
      },
      { upsert: true, new: true }
    );
  } catch (error) {
    throw mapMongoWriteError(error);
  }

  const student = await Student.findById(normalized.studentId).select('userId');
  if (student?.userId) {
    await createNotification(app, student.userId, `Result published for ${normalized.examType}. Grade: ${normalized.grade}.`, {
      title: 'Result Published',
      type: 'exam'
    });
  }

  await logAudit({
    userId: actor.id,
    role: actor.role,
    action: 'upload_result',
    module: 'results',
    metadata: {
      studentId: String(normalized.studentId),
      courseId: String(normalized.courseId),
      examType: normalized.examType,
      percentage: normalized.percentage,
      grade: normalized.grade
    }
  });

  return result;
};

const getMyResults = async ({ actor }) => {
  const student = await Student.findOne({ $or: [{ userId: actor.id }, { user: actor.id }] });
  if (!student) {
    throw new ApiError(404, 'Student profile not found');
  }

  return populateResultDetails(
    Result.find({
      $or: [{ student: student._id }, { studentId: student._id }]
    }).sort({ createdAt: -1 })
  );
};

module.exports = {
  createFacultyResult,
  listFacultyResults,
  updateFacultyResult,
  deleteFacultyResult,
  uploadResult,
  getMyResults,
  calculateGrade
};
