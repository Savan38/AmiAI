const asyncHandler = require('../utils/asyncHandler');
const attendanceSyncService = require('../services/attendanceSyncService');

const getActor = (req) => ({
  id: req.user?.id || req.user?._id,
  role: req.user?.role
});

const markAttendance = asyncHandler(async (req, res) => {
  const data = await attendanceSyncService.markAttendance({
    actor: getActor(req),
    payload: req.body,
    app: req.app
  });

  res.status(201).json({ success: true, data });
});

const getMyAttendance = asyncHandler(async (req, res) => {
  const data = await attendanceSyncService.getMyAttendance({ actor: getActor(req) });
  res.json({ success: true, data });
});

module.exports = {
  markAttendance,
  getMyAttendance
};
