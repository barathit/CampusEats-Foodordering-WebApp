const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getVendors, getVendor, getMyVendorProfile, createVendorProfile,
  updateVendorProfile, toggleVendorStatus, getVendorAnalytics
} = require('../controllers/vendorController');

router.get('/', getVendors);
router.get('/my-profile', protect, authorize('vendor', 'admin'), getMyVendorProfile);
router.get('/analytics', protect, authorize('vendor'), getVendorAnalytics);
router.post('/register', protect, createVendorProfile);
router.put('/my-profile', protect, authorize('vendor'), updateVendorProfile);
router.put('/toggle-status', protect, authorize('vendor'), toggleVendorStatus);
router.get('/:id', getVendor);

module.exports = router;
