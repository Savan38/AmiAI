const mongoose = require('mongoose');
const { ROLES, normalizeRole } = require('../constants/roles');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, required: true, minlength: 8 },
    role: {
      type: String,
      enum: ROLES,
      required: true,
      index: true,
      lowercase: true,
      set: normalizeRole
    },
    permissions: [{ type: String }],
    phone: { type: String, trim: true },
    avatar: { type: String },
    department: { type: String, trim: true },
    semester: { type: Number, min: 1, max: 12 },
    isActive: { type: Boolean, default: true },
    refreshToken: { type: String },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date }
  },
  { timestamps: true }
);

userSchema.pre('validate', function normalizeUserRole() {
  if (this.role) {
    this.role = normalizeRole(this.role);
  }
});

module.exports = mongoose.model('User', userSchema);
