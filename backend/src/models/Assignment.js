const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String },
    dueDate: { type: Date, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileUrl: { type: String },
    submissionFile: { type: String },
    status: { type: String, enum: ['pending', 'submitted', 'evaluated'], default: 'pending' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assignment', assignmentSchema);
