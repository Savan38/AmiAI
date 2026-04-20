const mongoose = require('mongoose');

const chatbotLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['student', 'faculty', 'admin', 'superadmin'], required: true },
    prompt: { type: String, required: true },
    intent: {
      type: String,
      enum: [
        'attendance_query',
        'timetable_query',
        'exam_query',
        'fee_query',
        'assignment_query',
        'result_query',
        'admin_report_query',
        'fallback'
      ],
      required: true
    },
    response: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChatbotLog', chatbotLogSchema);
