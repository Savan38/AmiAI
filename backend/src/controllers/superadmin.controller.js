const User = require('../models/User');
const Course = require('../models/Course');
const asyncHandler = require('../utils/asyncHandler');
const { registerByRole } = require('../services/roleRegistrationService');

const getSystemStats = asyncHandler(async (req, res) => {
  const [users, activeUsers, courses] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Course.countDocuments()
  ]);

  res.json({
    success: true,
    data: {
      users,
      activeUsers,
      courses
    }
  });
});

const registerSuperadmin = asyncHandler(async (req, res) => {
  const user = await registerByRole(req.body, 'superadmin');

  res.status(201).json({
    success: true,
    message: 'Superadmin registered successfully',
    data: { user }
  });
});

module.exports = {
  getSystemStats,
  registerSuperadmin
};
