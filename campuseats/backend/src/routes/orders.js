const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createOrder, getMyOrders, getOrder, updateOrderStatus,
  cancelOrder, getVendorOrders, initiatePayment, verifyPayment, rateOrder
} = require('../controllers/orderController');

router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/vendor-orders', protect, authorize('vendor'), getVendorOrders);
router.post('/initiate-payment', protect, initiatePayment);
router.post('/verify-payment', protect, verifyPayment);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('vendor', 'admin'), updateOrderStatus);
router.put('/:id/cancel', protect, cancelOrder);
router.post('/:id/rate', protect, rateOrder);

module.exports = router;
