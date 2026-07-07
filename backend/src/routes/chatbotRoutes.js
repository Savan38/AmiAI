const express = require('express');

const auth = require('../middleware/auth');
const chatbotController = require('../controllers/chatbotController');

const router = express.Router();

router.post('/message', auth, chatbotController.chat);
router.post('/chat', auth, chatbotController.chat);

module.exports = router;
