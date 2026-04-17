const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard, getUsers, getPendingVendors, approveVendor,
  toggleUser, getAllOrders, sendPushNotification, getRevenueReport
} = require('../controllers/adminController');
const { Banner, Category } = require('../models/index');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.put('/users/:id/toggle', toggleUser);
router.get('/vendors/pending', getPendingVendors);
router.put('/vendors/:id/approve', approveVendor);
router.get('/orders', getAllOrders);
router.post('/notifications/send', sendPushNotification);
router.get('/revenue-report', getRevenueReport);

// Banners
router.get('/banners', async (req, res, next) => {
  try {
    const banners = await Banner.find().sort({ order: 1 });
    res.json({ success: true, banners });
  } catch (err) { next(err); }
});

router.post('/banners', async (req, res, next) => {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json({ success: true, banner });
  } catch (err) { next(err); }
});

router.delete('/banners/:id', async (req, res, next) => {
  try {
    await Banner.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
