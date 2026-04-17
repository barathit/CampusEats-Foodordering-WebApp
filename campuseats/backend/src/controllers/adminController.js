const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { Notification, Banner } = require('../models/index');

const getDashboard = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers, totalVendors, totalOrders, pendingVendors,
      todayOrders, todayRevenue, recentOrders, monthlyRevenue
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Vendor.countDocuments({ isApproved: true }),
      Order.countDocuments(),
      Vendor.countDocuments({ isApproved: false }),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.aggregate([{ $match: { createdAt: { $gte: today }, status: 'completed' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.find().populate('userId', 'name').populate('vendorId', 'shopName').sort({ createdAt: -1 }).limit(10),
      Order.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
        { $sort: { _id: -1 } },
        { $limit: 12 }
      ])
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalVendors,
        totalOrders,
        pendingVendors,
        todayOrders,
        todayRevenue: todayRevenue[0]?.total || 0,
        recentOrders,
        monthlyRevenue
      }
    });
  } catch (err) {
    next(err);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];

    const users = await User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(query);
    res.json({ success: true, users, total });
  } catch (err) {
    next(err);
  }
};

const getPendingVendors = async (req, res, next) => {
  try {
    const vendors = await Vendor.find({ isApproved: false }).populate('userId', 'name email phone');
    res.json({ success: true, vendors });
  } catch (err) {
    next(err);
  }
};

const approveVendor = async (req, res, next) => {
  try {
    const { approve } = req.body;
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, { isApproved: approve }, { new: true }).populate('userId');
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    await Notification.create({
      userId: vendor.userId._id,
      title: approve ? 'Vendor Approved!' : 'Application Rejected',
      body: approve ? 'Your vendor account has been approved. Start selling now!' : 'Your vendor application was not approved.',
      type: 'system'
    });

    res.json({ success: true, vendor });
  } catch (err) {
    next(err);
  }
};

const toggleUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, isActive: user.isActive });
  } catch (err) {
    next(err);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = {};
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('userId', 'name email')
      .populate('vendorId', 'shopName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);
    res.json({ success: true, orders, total });
  } catch (err) {
    next(err);
  }
};

const sendPushNotification = async (req, res, next) => {
  try {
    const { title, body, targetRole } = req.body;
    const query = targetRole ? { role: targetRole } : {};
    const users = await User.find(query).select('_id');

    const notifications = users.map(u => ({
      userId: u._id,
      title,
      body,
      type: 'system'
    }));

    await Notification.insertMany(notifications);
    res.json({ success: true, message: `Notification sent to ${users.length} users` });
  } catch (err) {
    next(err);
  }
};

const getRevenueReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const match = { status: 'completed' };
    if (from && to) match.createdAt = { $gte: new Date(from), $lte: new Date(to) };

    const data = await Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          platformFees: { $sum: '$platformFee' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard, getUsers, getPendingVendors, approveVendor, toggleUser, getAllOrders, sendPushNotification, getRevenueReport };
