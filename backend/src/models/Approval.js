const mongoose = require('mongoose');

const approvalSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['faculty_registration', 'course_creation', 'exam_schedule', 'scholarship'],
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true
    },
    title: { type: String, required: true },
    details: { type: String },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewNote: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Approval', approvalSchema);
