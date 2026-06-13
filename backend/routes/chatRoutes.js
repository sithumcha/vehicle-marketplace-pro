const express = require('express');
const router = express.Router();
const { getConversations, getThread } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.get('/conversations', protect, getConversations);
router.get('/thread/:otherUserId', protect, getThread);

module.exports = router;
