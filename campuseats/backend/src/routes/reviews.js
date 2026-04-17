const express = require('express');
const router = express.Router();
const { Review } = require('../models/index');
const { protect } = require('../middleware/auth');

router.get('/vendor/:vendorId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ vendorId: req.params.vendorId, isHidden: false })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, reviews });
  } catch (err) { next(err); }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const review = await Review.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, review });
  } catch (err) { next(err); }
});

module.exports = router;
