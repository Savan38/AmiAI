const mongoose = require('mongoose');

const examSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    name: { type: String, required: true },
    date: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, required: true, min: 15 },
    room: { type: String, required: true },
    maxMarks: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['upcoming', 'completed'], default: 'upcoming' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Exam', examSchema);
