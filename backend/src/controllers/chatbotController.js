const { z } = require('zod');

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const chatbotService = require('../services/chatbotService');
const { normalizeRole, isAllowedRole } = require('../constants/roles');

const messageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().min(1).max(2000)
});

const schema = z.object({
  message: z.string().min(2).max(2000),
  role: z.enum(['student', 'faculty', 'admin', 'superadmin']).optional(),
  userId: z.string().optional(),
  history: z.array(messageSchema).max(5).optional(),
  messages: z.array(messageSchema).max(5).optional()
});

const chat = asyncHandler(async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    console.warn('chatbotController - validation failed', parsed.error.flatten());
    return res.status(400).json({ success: false, message: 'Validation failed', details: parsed.error.flatten() });
  }

  const requestedRole = parsed.data.role ? normalizeRole(parsed.data.role) : normalizeRole(req.user?.role);
  const authenticatedRole = normalizeRole(req.user?.role);

  if (!requestedRole || !isAllowedRole(requestedRole)) {
    console.warn('chatbotController - invalid role', requestedRole);
    return res.status(400).json({ success: false, message: 'Invalid role' });
  }

  if (authenticatedRole && requestedRole !== authenticatedRole) {
    console.warn('chatbotController - role mismatch', { requestedRole, authenticatedRole });
    return res.status(403).json({ success: false, message: 'Role mismatch for authenticated user' });
  }

  if (parsed.data.userId && String(parsed.data.userId) !== String(req.user?._id || req.user?.id)) {
    console.warn('chatbotController - user mismatch', { bodyUserId: parsed.data.userId, authUserId: req.user?._id || req.user?.id });
    return res.status(403).json({ success: false, message: 'User mismatch for authenticated request' });
  }

  try {
    console.log('Incoming message:', parsed.data.message);
    console.log('UserId:', req.user?._id || req.user?.id);
    console.log('chatbotController - incoming', {
      userId: req.user?._id || req.user?.id,
      requestedRole,
      message: parsed.data.message
    });

    const data = await chatbotService.chat({
      message: parsed.data.message,
      role: requestedRole,
      user: req.user,
      history: parsed.data.history || parsed.data.messages || []
    });

    const io = req.app.get('io');
    io?.to(`user:${req.user?._id || req.user?.id}`).emit('chatbot:update', {
      intent: data.intent,
      role: requestedRole,
      at: new Date().toISOString()
    });

    return res.json({ success: true, data });
  } catch (err) {
    console.error('chatbotController - unexpected error:', err && err.stack ? err.stack : err);
    return res.status(500).json({ success: false, message: 'Server error while processing chat request', error: err?.message || String(err) });
  }
});

module.exports = { chat };
