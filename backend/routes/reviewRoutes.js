const express = require('express');
const router = express.Router();
const { getAgentReviews, createReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.get('/agent/:agentId', getAgentReviews);
router.post('/agent/:agentId', protect, createReview);

module.exports = router;
