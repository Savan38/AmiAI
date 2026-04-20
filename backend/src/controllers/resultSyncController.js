const asyncHandler = require('../utils/asyncHandler');
const resultSyncService = require('../services/resultSyncService');

const getActor = (req) => ({
  id: req.user?.id || req.user?._id,
  role: req.user?.role
});

const uploadResult = asyncHandler(async (req, res) => {
  const data = await resultSyncService.uploadResult({
    actor: getActor(req),
    payload: req.body,
    app: req.app
  });

  res.status(201).json({ success: true, data });
});

const getMyResults = asyncHandler(async (req, res) => {
  const data = await resultSyncService.getMyResults({ actor: getActor(req) });
  res.json({ success: true, data });
});

module.exports = {
  uploadResult,
  getMyResults
};
