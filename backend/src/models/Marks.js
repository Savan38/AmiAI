const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    examType: { type: String, required: true, trim: true },
    obtained: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 }
  },
  { timestamps: true }
);

marksSchema.index({ studentId: 1, courseId: 1, examType: 1 }, { unique: true });

module.exports = mongoose.model('Marks', marksSchema);
