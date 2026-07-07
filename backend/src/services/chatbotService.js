const aiChatService = require('./aiChatService');

module.exports = {
  chat: aiChatService.chat,
  detectIntent: aiChatService.detectIntent,
  buildRolePrompt: aiChatService.buildRolePrompt,
  getTools: aiChatService.getTools
};
