const BaseRepository = require('../repositories/BaseRepository');
const CrudService = require('../services/crudService');
const createCrudController = require('./createCrudController');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendNotification } = require('../services/notificationService');

const service = new CrudService(new BaseRepository(Notification), 'Notification');
const controller = createCrudController(service);

controller.list = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 25, 1), 100);
  const skip = (page - 1) * limit;

  const filter = { userId: req.user.id };
  if (req.query.read === 'true') filter.read = true;
  if (req.query.read === 'false') filter.read = false;
  if (req.query.type) filter.type = req.query.type;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId: req.user.id, read: false })
  ]);

  res.json({
    success: true,
    data: items,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
      unreadCount
    }
  });
});

controller.create = asyncHandler(async (req, res) => {
  const { users = [], title, message, type = 'general', role } = req.body;
  if (!title || !message) {
    throw new ApiError(400, 'title and message are required');
  }

  const notifications = await sendNotification({
    app: req.app,
    users,
    title,
    message,
    type,
    role
  });

  res.status(201).json({ success: true, data: notifications });
});

controller.getById = asyncHandler(async (req, res) => {
  const item = await Notification.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!item) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, data: item });
});

controller.update = asyncHandler(async (req, res) => {
  const item = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: req.body },
    { new: true }
  );
  if (!item) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, data: item });
});

controller.markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: { read: true } },
    { new: true }
  );
  if (!notification) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, data: notification });
});

controller.remove = asyncHandler(async (req, res) => {
  const deleted = await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!deleted) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, message: 'Deleted successfully' });
});

module.exports = controller;
