const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const { WalletTransaction } = require('../models/index');

router.get('/', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('walletBalance');
    const transactions = await WalletTransaction.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, balance: user.walletBalance, transactions });
  } catch (err) { next(err); }
});

// Mock add money to wallet
router.post('/add', protect, async (req, res, next) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

    const user = await User.findById(req.user._id);
    user.walletBalance += amount;
    await user.save();

    await WalletTransaction.create({
      userId: req.user._id,
      type: 'credit',
      amount,
      description: 'Wallet recharge',
      balanceAfter: user.walletBalance
    });

    res.json({ success: true, balance: user.walletBalance });
  } catch (err) { next(err); }
});

module.exports = router;
