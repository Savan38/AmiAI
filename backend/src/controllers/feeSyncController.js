const asyncHandler = require('../utils/asyncHandler');
const feeSyncService = require('../services/feeSyncService');

const getActor = (req) => ({
  id: req.user?.id || req.user?._id,
  role: req.user?.role
});

const createFee = asyncHandler(async (req, res) => {
  const data = await feeSyncService.createFee({
    actor: getActor(req),
    payload: req.body,
    app: req.app
  });

  res.status(201).json({ success: true, data });
});

const getMyFees = asyncHandler(async (req, res) => {
  const data = await feeSyncService.getMyFees({ actor: getActor(req) });
  res.json({ success: true, data });
});

const payFee = asyncHandler(async (req, res) => {
  const data = await feeSyncService.payFee({ actor: getActor(req), payload: req.body });
  res.json({ success: true, data });
});

module.exports = {
  createFee,
  getMyFees,
  payFee
};
