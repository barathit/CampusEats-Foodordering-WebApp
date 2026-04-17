// users.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const { Notification, WalletTransaction } = require('../models/index');

router.get('/profile', protect, (req, res) => res.json({ success: true, user: req.user }));

router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, phone, avatar, preferences, collegeId } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, avatar, preferences, collegeId }, { new: true });
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

router.get('/notifications', protect, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, notifications });
  } catch (err) { next(err); }
});

router.put('/notifications/read-all', protect, async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user._id }, { isRead: true });
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.get('/wallet', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('walletBalance');
    const transactions = await WalletTransaction.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, balance: user.walletBalance, transactions });
  } catch (err) { next(err); }
});

module.exports = router;
