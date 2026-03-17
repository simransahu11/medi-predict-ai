const express = require('express');
const { chatWithBot, getHealthTips } = require('../controllers/chatbotController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/chat', protect, chatWithBot);
router.get('/health-tips', getHealthTips);

module.exports = router;
