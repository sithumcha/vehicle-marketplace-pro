const express = require('express');
const router = express.Router();
const { bulkUploadInventory } = require('../controllers/agentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/bulk-load', protect, authorize('Agent', 'Admin'), bulkUploadInventory);

module.exports = router;
