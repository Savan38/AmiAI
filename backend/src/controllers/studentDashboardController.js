const asyncHandler = require('../utils/asyncHandler');
const studentDashboardService = require('../services/studentDashboardService');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await studentDashboardService.getStudentDashboard(req.user);
  res.json({ success: true, data });
});

module.exports = { getDashboard };
