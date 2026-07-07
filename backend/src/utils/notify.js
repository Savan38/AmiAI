const { sendNotification } = require('../services/notificationService');

const safeNotify = async ({ app, users = [], title, message, type = 'general', role }) => {
  try {
    if (!title || !message) return [];
    return await sendNotification({ app, users, title, message, type, role });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[notify] Failed to emit notification:', error.message);
    }
    return [];
  }
};

module.exports = { safeNotify };
