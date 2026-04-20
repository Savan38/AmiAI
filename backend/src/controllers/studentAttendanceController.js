const asyncHandler = require('../utils/asyncHandler');
const studentAttendanceService = require('../services/studentAttendanceService');

const getAttendance = asyncHandler(async (req, res) => {
  const data = await studentAttendanceService.getStudentAttendance(req.user);
  res.json({ success: true, data });
});

module.exports = { getAttendance };
