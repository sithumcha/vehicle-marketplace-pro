const express = require('express');
const router = express.Router();
const { getAgentAnalytics, recordLeadClick } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/dashboard', protect, authorize('Agent', 'Admin'), getAgentAnalytics);
router.post('/lead-click', recordLeadClick);

module.exports = router;
