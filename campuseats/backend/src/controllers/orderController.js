const Order = require('../models/Order');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const User = require('../models/User');
const { Coupon, WalletTransaction, Notification } = require('../models/index');

const createOrder = async (req, res, next) => {
  try {
    const { vendorId, items, paymentMethod, couponCode, walletAmountUsed, scheduledFor, specialInstructions } = req.body;

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isAvailable) {
        return res.status(400).json({ error: `Product ${item.name} is not available` });
      }
      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
        subtotal: itemSubtotal
      });
    }

    // Coupon validation
    let couponDiscount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode, isActive: true, expiryDate: { $gt: new Date() } });
      if (coupon && subtotal >= coupon.minOrderAmount && coupon.usedCount < coupon.usageLimit) {
        couponDiscount = coupon.discountType === 'percentage'
          ? Math.min(subtotal * coupon.discountValue / 100, coupon.maxDiscount || Infinity)
          : coupon.discountValue;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    // Wallet
    let walletUsed = 0;
    if (walletAmountUsed > 0) {
      const user = await User.findById(req.user._id);
      walletUsed = Math.min(walletAmountUsed, user.walletBalance, subtotal - couponDiscount);
      user.walletBalance -= walletUsed;
      await user.save();

      await WalletTransaction.create({
        userId: req.user._id,
        type: 'debit',
        amount: walletUsed,
        description: 'Used for order',
        balanceAfter: user.walletBalance
      });
    }

    const platformFee = Math.round(subtotal * 0.02); // 2% platform fee
    const total = Math.max(0, subtotal - couponDiscount - walletUsed + platformFee);

    const order = await Order.create({
      userId: req.user._id,
      vendorId,
      items: orderItems,
      subtotal,
      couponCode,
      couponDiscount,
      walletAmountUsed: walletUsed,
      platformFee,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'cash' ? 'pending' : 'pending',
      scheduledFor,
      isScheduled: !!scheduledFor,
      specialInstructions,
      timeline: [{ status: 'pending', note: 'Order placed' }]
    });

    // Update vendor stats
    await Vendor.findByIdAndUpdate(vendorId, { $inc: { totalOrders: 1 } });

    // Update product order counts
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { totalOrders: item.quantity } });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.to(`vendor_${vendorId}`).emit('new_order', { order });
    io.to('admin_room').emit('new_order', { order });

    // Create notification for vendor
    const vendor = await Vendor.findById(vendorId).populate('userId');
    if (vendor?.userId) {
      await Notification.create({
        userId: vendor.userId._id,
        title: 'New Order!',
        body: `Order #${order.orderNumber} received`,
        type: 'order',
        data: { orderId: order._id }
      });
    }

    const populated = await Order.findById(order._id).populate('vendorId', 'shopName logo');
    res.status(201).json({ success: true, order: populated });
  } catch (err) {
    next(err);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { userId: req.user._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('vendorId', 'shopName logo')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);
    res.json({ success: true, orders, total });
  } catch (err) {
    next(err);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name phone')
      .populate('vendorId', 'shopName logo location phone');
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, estimatedTime } = req.body;
    const order = await Order.findById(req.params.id).populate('userId');
    if (!order) return res.status(404).json({ error: 'Order not found' });

    order.status = status;
    if (estimatedTime) order.estimatedTime = estimatedTime;
    order.timeline.push({ status, note: note || `Order ${status}`, timestamp: new Date() });

    // Handle payment on completion
    if (status === 'completed') {
      order.paymentStatus = 'paid';
      const vendor = await Vendor.findById(order.vendorId);
      if (vendor) {
        vendor.totalRevenue += order.total;
        await vendor.save();
      }
    }

    // Handle rejection - refund wallet
    if (status === 'rejected' || status === 'cancelled') {
      if (order.walletAmountUsed > 0) {
        const user = await User.findById(order.userId);
        user.walletBalance += order.walletAmountUsed;
        await user.save();
        await WalletTransaction.create({
          userId: order.userId._id,
          type: 'credit',
          amount: order.walletAmountUsed,
          description: 'Refund for cancelled order',
          balanceAfter: user.walletBalance
        });
      }
      order.paymentStatus = 'refunded';
    }

    await order.save();

    // Emit socket
    const io = req.app.get('io');
    io.to(`order_${order._id}`).emit('order_updated', { status, order });

    // Notify user
    await Notification.create({
      userId: order.userId._id,
      title: `Order ${status}`,
      body: `Your order #${order.orderNumber} is now ${status}`,
      type: 'order',
      data: { orderId: order._id }
    });

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ error: 'Order cannot be cancelled at this stage' });
    }

    order.status = 'cancelled';
    order.cancelReason = reason;
    order.timeline.push({ status: 'cancelled', note: reason || 'Cancelled by user' });
    await order.save();

    const io = req.app.get('io');
    io.to(`vendor_${order.vendorId}`).emit('order_cancelled', { orderId: order._id });

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

const getVendorOrders = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    const { status, page = 1, limit = 20 } = req.query;
    const query = { vendorId: vendor._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('userId', 'name phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);
    res.json({ success: true, orders, total });
  } catch (err) {
    next(err);
  }
};

// Mock payment
const initiatePayment = async (req, res, next) => {
  try {
    const { amount, orderId } = req.body;
    // Mock payment response (Razorpay-like structure)
    const mockPayment = {
      id: `pay_mock_${Date.now()}`,
      amount: amount * 100,
      currency: 'INR',
      status: 'created',
      orderId,
      key: 'rzp_mock_key',
      notes: { orderId }
    };
    res.json({ success: true, payment: mockPayment });
  } catch (err) {
    next(err);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, paymentId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Mock verification - always succeeds
    order.paymentStatus = 'paid';
    order.paymentId = paymentId;
    await order.save();

    res.json({ success: true, message: 'Payment verified', order });
  } catch (err) {
    next(err);
  }
};

const rateOrder = async (req, res, next) => {
  try {
    const { rating, review } = req.body;
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.status !== 'completed') return res.status(400).json({ error: 'Can only rate completed orders' });
    if (order.isRated) return res.status(400).json({ error: 'Already rated' });

    order.rating = rating;
    order.review = review;
    order.isRated = true;
    await order.save();

    // Update vendor rating
    const vendor = await Vendor.findById(order.vendorId);
    vendor.totalRating += rating;
    vendor.ratingCount += 1;
    vendor.avgRating = vendor.totalRating / vendor.ratingCount;
    await vendor.save();

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

module.exports = { createOrder, getMyOrders, getOrder, updateOrderStatus, cancelOrder, getVendorOrders, initiatePayment, verifyPayment, rateOrder };
