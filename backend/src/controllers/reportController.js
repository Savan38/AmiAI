const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const Fee = require('../models/Fee');
const Result = require('../models/Result');

const analytics = asyncHandler(async (req, res) => {
  const [totalUsers, students, faculty, pendingFees, approvedResults] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'faculty' }),
    Fee.countDocuments({ status: { $in: ['pending', 'overdue'] } }),
    Result.countDocuments({ approved: true })
  ]);

  res.json({
    success: true,
    data: { totalUsers, students, faculty, pendingFees, approvedResults }
  });
});

module.exports = { analytics };
