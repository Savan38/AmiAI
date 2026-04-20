const mongoose = require('mongoose');

const generateEnrollmentNo = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `AMITY-${year}-${random}`;
};

const studentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    name: { type: String, trim: true, default: 'Student' },
    department: { type: String, trim: true, default: 'Unknown' },
    enrollmentNo: { type: String, trim: true, required: true, unique: true, index: true },
    program: { type: String, trim: true, default: 'Unknown' },
    semester: { type: Number, min: 1, max: 12, default: 1 },
    cgpa: { type: Number, min: 0, max: 10, default: 0 }
  },
  { timestamps: true }
);

studentSchema.statics.generateUniqueEnrollmentNo = async function generateUniqueEnrollmentNo() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const enrollmentNo = generateEnrollmentNo();
    const existing = await this.exists({ enrollmentNo });
    if (!existing) return enrollmentNo;
  }

  throw new Error('Failed to generate unique enrollment number');
};

studentSchema.pre('validate', async function ensureEnrollmentNo() {
  if (this.enrollmentNo && String(this.enrollmentNo).trim()) {
    this.enrollmentNo = String(this.enrollmentNo).trim();
    return;
  }

  this.enrollmentNo = await this.constructor.generateUniqueEnrollmentNo();
});

module.exports = mongoose.model('Student', studentSchema);
