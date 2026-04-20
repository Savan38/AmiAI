const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { registerByRole } = require('../services/roleRegistrationService');
const { normalizeRole, isAllowedRole } = require('../constants/roles');

const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search = '' } = req.query;
  const filter = {};

  const normalizedRole = normalizeRole(role);
  if (normalizedRole && isAllowedRole(normalizedRole)) {
    filter.role = new RegExp(`^${normalizedRole}$`, 'i');
  }

  if (search) {
    const regex = new RegExp(String(search).trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { department: regex }];
  }

  const users = await User.find(filter)
    .select('-password -refreshToken')
    .sort({ createdAt: -1 })
    .lean();

  const data = users.map((user) => ({
    ...user,
    id: String(user._id),
    role: normalizeRole(user.role)
  }));

  console.log('QUERY ROLE:', req.query.role);
  console.log('FILTER:', filter);
  console.log('RESULT:', data.length);

  res.json({ success: true, data });
});

const registerAdmin = asyncHandler(async (req, res) => {
  const user = await registerByRole(req.body, 'admin');

  res.status(201).json({
    success: true,
    message: 'Admin registered successfully',
    data: { user }
  });
});

module.exports = {
  getAllUsers,
  registerAdmin
};
