const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const studentTimetableService = require('../services/studentTimetableService');

const getTimetable = asyncHandler(async (req, res) => {
  const student = await User.findById(req.user.id).select('_id department semester');
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  const { timetable, warning } = await studentTimetableService.getStudentTimetable(student);
  res.json({ success: true, timetable, data: timetable, warning });
});

module.exports = { getTimetable };
