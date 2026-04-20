const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    code: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    department: { type: String, required: true, index: true },
    semester: { type: Number, required: true, min: 1, max: 12, default: 1, index: true },
    credits: { type: Number, required: true, min: 1, max: 6 },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    schedule: { type: String },
    room: { type: String },
    active: { type: Boolean, default: true }
  },
  { timestamps: true, collection: 'courses' }
);

courseSchema.pre('validate', function syncTitleAndName(next) {
  if (!this.title && this.name) this.title = this.name;
  if (!this.name && this.title) this.name = this.title;

  // Keep faculty/facultyId in sync while maintaining backward compatibility.
  if (!this.faculty && this.facultyId) this.faculty = this.facultyId;
  if (!this.facultyId && this.faculty) this.facultyId = this.faculty;

  next();
});

module.exports = mongoose.model('Course', courseSchema);
