const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const ApiError = require('../utils/ApiError');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/tokens');
const { sendMail } = require('../utils/mailer');
const User = require('../models/User');
const Student = require('../models/Student');
const { normalizeRole } = require('../constants/roles');

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: normalizeRole(user.role),
  avatar: user.avatar,
  department: user.department,
  phone: user.phone,
  isActive: user.isActive
});

const issueTokens = (user) => {
  const id = user._id.toString();
  const normalizedRole = normalizeRole(user.role);
  const payload = { id, sub: id, role: normalizedRole, normalizedRole };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload)
  };
};

const ensureStudentProfile = async (user, overrides = {}) => {
  if (!user || user.role !== 'student') return;

  const existingStudent = await Student.findOne({ userId: user._id }).select('_id');
  if (existingStudent) return;

  const providedEnrollmentNo = overrides.enrollmentNo && String(overrides.enrollmentNo).trim();
  let enrollmentNo = providedEnrollmentNo || await Student.generateUniqueEnrollmentNo();

  if (providedEnrollmentNo) {
    const existingEnrollment = await Student.findOne({ enrollmentNo: providedEnrollmentNo }).select('_id');
    if (existingEnrollment) {
      throw new ApiError(409, 'Enrollment number already exists');
    }
    enrollmentNo = providedEnrollmentNo;
  }

  await Student.create({
    userId: user._id,
    name: overrides.name || user.name || 'Student',
    cgpa: 0,
    department: overrides.department || user.department || 'Unknown',
    semester: Number(overrides.semester) || 1,
    enrollmentNo
  });
};

const login = async ({ email, password, role }) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'Account is disabled');

  if (role && normalizeRole(role) !== normalizeRole(user.role)) {
    throw new ApiError(403, 'Access denied. Please login with correct role.');
  }

  await ensureStudentProfile(user);

  const tokens = issueTokens(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user: safeUser(user), ...tokens };
};

const register = async (payload) => {
  const exists = await User.findOne({ email: payload.email.toLowerCase() });
  if (exists) throw new ApiError(409, 'Email already registered');

  const hashed = await bcrypt.hash(payload.password, 12);
  const normalizedRole = normalizeRole(payload.role || 'student');
  const normalizedDepartment = payload.department ? String(payload.department).trim().toUpperCase() : undefined;
  const normalizedSemester = payload.semester !== undefined && payload.semester !== null
    ? Number(payload.semester)
    : undefined;

  if (normalizedRole === 'student') {
    if (!normalizedDepartment) {
      throw new ApiError(400, 'department is required for student registration');
    }

    if (!Number.isInteger(normalizedSemester) || normalizedSemester < 1 || normalizedSemester > 12) {
      throw new ApiError(400, 'semester must be an integer between 1 and 12 for student registration');
    }
  }

  const user = await User.create({
    name: payload.name,
    email: payload.email.toLowerCase(),
    password: hashed,
    role: normalizedRole,
    phone: payload.phone,
    department: normalizedDepartment,
    semester: normalizedSemester
  });

  await ensureStudentProfile(user, {
    name: payload.name,
    department: normalizedDepartment,
    semester: normalizedSemester,
    enrollmentNo: payload.enrollmentNo
  });

  const tokens = issueTokens(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user: safeUser(user), ...tokens };
};

const rotateRefresh = async (refreshToken) => {
  if (!refreshToken) throw new ApiError(401, 'Refresh token required');

  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.sub);
  if (!user || user.refreshToken !== refreshToken) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const tokens = issueTokens(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user: safeUser(user), ...tokens };
};

const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

const forgotPassword = async (email, frontendUrl) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return;

  const token = crypto.randomBytes(24).toString('hex');
  user.resetPasswordToken = token;
  user.resetPasswordExpires = new Date(Date.now() + 1000 * 60 * 30);
  await user.save();

  const resetUrl = `${frontendUrl}/auth/reset-password?token=${token}`;
  await sendMail({
    to: user.email,
    subject: 'Reset your Amity University password',
    html: `<p>Click the link below to reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`
  });
};

const resetPassword = async (token, password) => {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() }
  });
  if (!user) throw new ApiError(400, 'Reset token is invalid or expired');

  user.password = await bcrypt.hash(password, 12);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.refreshToken = null;
  await user.save();
};

module.exports = {
  login,
  register,
  rotateRefresh,
  logout,
  forgotPassword,
  resetPassword
};
