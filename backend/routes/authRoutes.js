const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  setupMFA, 
  verifyMFA, 
  disableMFA, 
  getMe, 
  updateStorefront,
  updateProfile,
  updatePassword,
  saveSearch,
  deleteSavedSearch
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.post('/mfa/setup', protect, setupMFA);
router.post('/mfa/verify', verifyMFA);
router.post('/mfa/disable', protect, disableMFA);
router.put('/storefront', protect, authorize('Agent'), updateStorefront);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);

router.post('/saved-searches', protect, saveSearch);
router.delete('/saved-searches/:id', protect, deleteSavedSearch);

module.exports = router;
