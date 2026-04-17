const express = require('express');
const router = express.Router();
const { Coupon } = require('../models/index');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, async (req, res, next) => {
  try {
    const coupons = await Coupon.find({ isActive: true, expiryDate: { $gt: new Date() } });
    res.json({ success: true, coupons });
  } catch (err) { next(err); }
});

router.post('/validate', protect, async (req, res, next) => {
  try {
    const { code, amount } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true, expiryDate: { $gt: new Date() } });
    if (!coupon) return res.status(404).json({ error: 'Invalid or expired coupon' });
    if (amount < coupon.minOrderAmount) return res.status(400).json({ error: `Minimum order ₹${coupon.minOrderAmount} required` });
    if (coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ error: 'Coupon limit reached' });

    const discount = coupon.discountType === 'percentage'
      ? Math.min(amount * coupon.discountValue / 100, coupon.maxDiscount || Infinity)
      : coupon.discountValue;

    res.json({ success: true, coupon, discount: Math.round(discount) });
  } catch (err) { next(err); }
});

router.post('/', protect, authorize('admin', 'vendor'), async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (err) { next(err); }
});

router.put('/:id', protect, authorize('admin', 'vendor'), async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, coupon });
  } catch (err) { next(err); }
});

module.exports = router;
