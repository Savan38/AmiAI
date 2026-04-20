const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', default: null, index: true },
    examType: { type: String, required: true, trim: true },
    marksObtained: { type: Number, min: 0 },
    marks: { type: Number, min: 0 },
    obtainedMarks: { type: Number, required: true, min: 0 },
    totalMarks: { type: Number, required: true, min: 1 },
    percentage: { type: Number, min: 0, max: 100 },
    grade: { type: String, required: true },
    approved: { type: Boolean, default: false }
  },
  { timestamps: true }
);

resultSchema.index({ studentId: 1, examId: 1 }, { unique: true, partialFilterExpression: { examId: { $type: 'objectId' } } });
resultSchema.index({ studentId: 1, courseId: 1, examId: 1 }, { unique: true });
resultSchema.index({ student: 1, course: 1, examType: 1 }, { unique: true });

resultSchema.pre('validate', function syncMarksAndPercentage(next) {
  if (!this.student && this.studentId) {
    this.student = this.studentId;
  }

  if (!this.studentId && this.student) {
    this.studentId = this.student;
  }

  if (!this.course && this.courseId) {
    this.course = this.courseId;
  }

  if (!this.courseId && this.course) {
    this.courseId = this.course;
  }

  if (this.marks === undefined || this.marks === null) {
    this.marks = this.obtainedMarks;
  }

  if (this.marksObtained === undefined || this.marksObtained === null) {
    this.marksObtained = this.obtainedMarks;
  }

  if (this.obtainedMarks === undefined || this.obtainedMarks === null) {
    this.obtainedMarks = this.marksObtained ?? this.marks;
  }

  if (this.marksObtained === undefined || this.marksObtained === null) {
    this.marksObtained = this.obtainedMarks;
  }

  this.marks = this.obtainedMarks;

  if ((this.percentage === undefined || this.percentage === null) && this.totalMarks) {
    this.percentage = Math.round((this.obtainedMarks / this.totalMarks) * 100);
  }

  next();
});

module.exports = mongoose.model('Result', resultSchema);
