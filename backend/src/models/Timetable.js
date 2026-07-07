const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    day: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    duration: { type: Number, required: true },
    room: { type: String, required: true, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

timetableSchema.index({ course: 1, day: 1, startTime: 1, endTime: 1, room: 1 }, { unique: true });
timetableSchema.index({ startTime: 1 });

timetableSchema.pre('validate', function normalizeRoom(next) {
  if (this.room) {
    this.room = String(this.room).trim();
  }
  next();
});

module.exports = mongoose.model('Timetable', timetableSchema);
