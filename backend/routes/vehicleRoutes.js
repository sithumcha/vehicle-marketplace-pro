const express = require('express');
const router = express.Router();
const { 
  getVehicles, 
  getVehicleById, 
  createVehicle, 
  updateVehicle, 
  deleteVehicle,
  toggleWishlist,
  configureWishlistAlert
} = require('../controllers/vehicleController');
const { getComparisonSpecs } = require('../controllers/comparisonController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const rateLimiter = require('../middleware/rateLimiter');

// Public search endpoint with rate limiting bot protection
router.get('/', rateLimiter({ max: 60, windowMs: 1 * 60 * 1000 }), getVehicles);

// Specs Comparison alignment endpoint
router.get('/compare', getComparisonSpecs);

// Specific detail profile view
router.get('/:id', getVehicleById);

// Protected vehicle CRUD
router.post('/', protect, authorize('Agent', 'Admin'), createVehicle);
router.put('/:id', protect, updateVehicle);
router.delete('/:id', protect, deleteVehicle);

// Protected wishlist triggers
router.post('/wishlist/toggle', protect, toggleWishlist);
router.post('/wishlist/config', protect, configureWishlistAlert);

module.exports = router;
