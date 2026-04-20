const Notification = require('../models/Notification');
const User = require('../models/User');
const { getIO } = require('../sockets');
const { normalizeRole, isAllowedRole } = require('../constants/roles');

const DEFAULT_DEDUPE_WINDOW_MS = 60 * 1000;

const resolveIO = (app) => {
  const ioFromApp = app?.get ? app.get('io') : null;
  if (ioFromApp) return ioFromApp;

  try {
    return getIO();
  } catch {
    return null;
  }
};

const resolveUserIdsForRole = async (role) => {
  const normalizedRole = normalizeRole(role);
  if (!normalizedRole || !isAllowedRole(normalizedRole)) return [];

  const users = await User.find({ role: normalizedRole }).select('_id').lean();
  return users.map((user) => String(user._id));
};

const sanitizeUserIds = (userIds) => {
  return Array.from(new Set((userIds || []).map((id) => String(id)).filter(Boolean)));
};

const filterOutRecentDuplicates = async ({ userIds, title, message, type, dedupeWindowMs }) => {
  if (!userIds.length) return [];

  const cutoffDate = new Date(Date.now() - Number(dedupeWindowMs || DEFAULT_DEDUPE_WINDOW_MS));
  const existing = await Notification.find({
    userId: { $in: userIds },
    title,
    message,
    type,
    createdAt: { $gte: cutoffDate }
  })
    .select('userId')
    .lean();

  const blockedUserIdSet = new Set(existing.map((item) => String(item.userId)));
  return userIds.filter((userId) => !blockedUserIdSet.has(String(userId)));
};

const emitRealtime = (io, notification) => {
  if (!io) return;
  io.to(`user:${String(notification.userId)}`).emit('notification:new', notification);
  if (notification.role) {
    io.to(`role:${String(notification.role)}`).emit('notification:role', notification);
  }
};

const sendNotification = async ({
  app,
  users = [],
  title,
  message,
  type = 'general',
  role,
  read = false,
  dedupeWindowMs = DEFAULT_DEDUPE_WINDOW_MS
}) => {
  if (!title || !message) {
    throw new Error('title and message are required');
  }

  const normalizedRole = normalizeRole(role);
  const roleUsers = normalizedRole ? await resolveUserIdsForRole(normalizedRole) : [];
  const targetUsers = sanitizeUserIds([...users, ...roleUsers]);
  if (!targetUsers.length) return [];

  const allowedUsers = await filterOutRecentDuplicates({
    userIds: targetUsers,
    title,
    message,
    type,
    dedupeWindowMs
  });

  if (!allowedUsers.length) return [];

  const payload = allowedUsers.map((userId) => ({
    userId,
    title,
    message,
    type,
    role: normalizedRole && isAllowedRole(normalizedRole) ? normalizedRole : undefined,
    read: Boolean(read)
  }));

  const notifications = await Notification.insertMany(payload);
  const io = resolveIO(app);
  notifications.forEach((notification) => emitRealtime(io, notification));
  return notifications;
};

const createNotification = async (app, userId, message, options = {}) => {
  const rows = await sendNotification({
    app,
    users: [userId],
    title: options.title || 'System Update',
    message,
    type: options.type || 'system',
    role: options.role,
    dedupeWindowMs: options.dedupeWindowMs
  });

  return rows[0] || null;
};

const createBulkNotifications = async (app, userIds, message, options = {}) => {
  return sendNotification({
    app,
    users: userIds,
    title: options.title || 'System Update',
    message,
    type: options.type || 'system',
    role: options.role,
    dedupeWindowMs: options.dedupeWindowMs
  });
};

module.exports = {
  sendNotification,
  createNotification,
  createBulkNotifications
};
