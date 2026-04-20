const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
  },
  { timestamps: true }
);

enrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

enrollmentSchema.pre('validate', function syncLegacyAndCanonicalFields(next) {
  if (!this.student && this.studentId) this.student = this.studentId;
  if (!this.studentId && this.student) this.studentId = this.student;
  if (!this.course && this.courseId) this.course = this.courseId;
  if (!this.courseId && this.course) this.courseId = this.course;
  next();
});

module.exports = mongoose.model('Enrollment', enrollmentSchema);
