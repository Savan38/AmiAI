const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    employeeId: { type: String, required: true, unique: true, index: true },
    designation: { type: String, required: true },
    specialization: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Faculty', facultySchema);
