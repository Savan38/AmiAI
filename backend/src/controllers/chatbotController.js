const { z } = require('zod');

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const chatbotService = require('../services/chatbotService');

const schema = z.object({ message: z.string().min(2).max(1000) });

const chat = asyncHandler(async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, 'Validation failed', parsed.error.flatten());

  const data = await chatbotService.chat(parsed.data.message, req.user);

  const io = req.app.get('io');
  io.to(`user:${req.user._id}`).emit('chatbot:update', {
    intent: data.intent,
    at: new Date().toISOString()
  });

  res.json({ success: true, data });
});

module.exports = { chat };
