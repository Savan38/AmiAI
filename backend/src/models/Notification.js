const mongoose = require('mongoose');
const { ROLES } = require('../constants/roles');

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['exam', 'assignment', 'attendance', 'timetable', 'course', 'fee', 'placement', 'general', 'security', 'system'],
      default: 'general'
    },
    role: {
      type: String,
      enum: ROLES,
      index: true
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
