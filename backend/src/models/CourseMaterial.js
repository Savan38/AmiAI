const mongoose = require('mongoose');

const courseMaterialSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['document', 'notes', 'video', 'link'], default: 'document' },
    fileUrl: { type: String },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('CourseMaterial', courseMaterialSchema);
