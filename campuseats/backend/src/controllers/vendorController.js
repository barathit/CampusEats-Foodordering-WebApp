const Vendor = require('../models/Vendor');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');

const getVendors = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 12 } = req.query;
    const query = { isApproved: true, isActive: true };

    if (category && category !== 'All') query.category = category;
    if (search) query.$or = [
      { shopName: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];

    const vendors = await Vendor.find(query)
      .sort({ avgRating: -1, totalOrders: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Vendor.countDocuments(query);
    res.json({ success: true, vendors, total });
  } catch (err) {
    next(err);
  }
};

const getVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('userId', 'name email phone');
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
    res.json({ success: true, vendor });
  } catch (err) {
    next(err);
  }
};

const getMyVendorProfile = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found' });
    res.json({ success: true, vendor });
  } catch (err) {
    next(err);
  }
};

const createVendorProfile = async (req, res, next) => {
  try {
    const exists = await Vendor.findOne({ userId: req.user._id });
    if (exists) return res.status(400).json({ error: 'Vendor profile already exists' });

    const vendor = await Vendor.create({ ...req.body, userId: req.user._id });
    await User.findByIdAndUpdate(req.user._id, { role: 'vendor' });
    res.status(201).json({ success: true, vendor });
  } catch (err) {
    next(err);
  }
};

const updateVendorProfile = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOneAndUpdate(
      { userId: req.user._id },
      req.body,
      { new: true }
    );
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
    res.json({ success: true, vendor });
  } catch (err) {
    next(err);
  }
};

const toggleVendorStatus = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    vendor.isOpen = !vendor.isOpen;
    await vendor.save();
    res.json({ success: true, isOpen: vendor.isOpen });
  } catch (err) {
    next(err);
  }
};

const getVendorAnalytics = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayOrders, totalOrders, revenueData, topProducts, hourlyData] = await Promise.all([
      Order.countDocuments({ vendorId: vendor._id, createdAt: { $gte: today }, status: { $ne: 'cancelled' } }),
      Order.countDocuments({ vendorId: vendor._id, status: 'completed' }),
      Order.aggregate([
        { $match: { vendorId: vendor._id, status: 'completed' } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
        { $sort: { _id: -1 } },
        { $limit: 30 }
      ]),
      Order.aggregate([
        { $match: { vendorId: vendor._id, status: 'completed' } },
        { $unwind: '$items' },
        { $group: { _id: '$items.name', count: { $sum: '$items.quantity' }, revenue: { $sum: '$items.subtotal' } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]),
      Order.aggregate([
        { $match: { vendorId: vendor._id, status: 'completed', createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      success: true,
      analytics: {
        todayOrders,
        totalOrders,
        totalRevenue: vendor.totalRevenue,
        avgRating: vendor.avgRating,
        revenueData,
        topProducts,
        hourlyData
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getVendors, getVendor, getMyVendorProfile, createVendorProfile, updateVendorProfile, toggleVendorStatus, getVendorAnalytics };
