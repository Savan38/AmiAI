const asyncHandler = require('../utils/asyncHandler');
const financeRoleService = require('../services/financeRoleService');

const getActor = (req) => ({
  id: req.user?.id || req.user?._id,
  role: req.user?.role
});

const getMyFees = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getStudentFees({ actor: getActor(req) });
  res.json({ success: true, data });
});

const getMyFeeById = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getStudentFeeById({ actor: getActor(req), feeId: req.params.id });
  res.json({ success: true, data });
});

const payMyFee = asyncHandler(async (req, res) => {
  const data = await financeRoleService.payMyFee({
    actor: getActor(req),
    feeId: req.body.feeId,
    amount: req.body.amount
  });
  res.json({ success: true, data });
});

const getMyPayroll = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getMyPayroll({ actor: getActor(req) });
  res.json({ success: true, data });
});

const createPayroll = asyncHandler(async (req, res) => {
  const data = await financeRoleService.createPayroll({ actor: getActor(req), payload: req.body, app: req.app });
  res.status(201).json({ success: true, data });
});

const getAdminOverview = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getAdminOverview();
  res.json({ success: true, data });
});

const getAdminFees = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getAdminFees(req.query || {});
  res.json({ success: true, data });
});

const createAdminFee = asyncHandler(async (req, res) => {
  const data = await financeRoleService.createAdminFee({ actor: getActor(req), payload: req.body, app: req.app });
  res.status(201).json({ success: true, data });
});

const markAdminFeePaid = asyncHandler(async (req, res) => {
  const data = await financeRoleService.markAdminFeePaid({ actor: getActor(req), feeId: req.params.id });
  res.json({ success: true, data });
});

const applyLateFine = asyncHandler(async (req, res) => {
  const data = await financeRoleService.applyLateFine({
    actor: getActor(req),
    feeId: req.params.id,
    fineAmount: req.body.fineAmount
  });
  res.json({ success: true, data });
});

const getAdminTransactions = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getAdminTransactions(req.query || {});
  res.json({ success: true, data });
});

const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getRevenueAnalytics({ app: req.app });
  res.json({ success: true, data });
});

const getDepartmentRevenue = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getDepartmentRevenue();
  res.json({ success: true, data });
});

const getKpis = asyncHandler(async (req, res) => {
  const data = await financeRoleService.getKpis();
  res.json({ success: true, data });
});

module.exports = {
  getMyFees,
  getMyFeeById,
  payMyFee,
  getMyPayroll,
  createPayroll,
  getAdminOverview,
  getAdminFees,
  createAdminFee,
  markAdminFeePaid,
  applyLateFine,
  getAdminTransactions,
  getRevenueAnalytics,
  getDepartmentRevenue,
  getKpis
};
