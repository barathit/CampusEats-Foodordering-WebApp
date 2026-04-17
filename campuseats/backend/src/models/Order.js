const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  orderNumber: { type: String, unique: true },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    price: Number,
    quantity: Number,
    image: String,
    variant: String,
    addons: [{ name: String, price: Number }],
    subtotal: Number
  }],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  platformFee: { type: Number, default: 0 },
  total: { type: Number, required: true },
  couponCode: { type: String },
  couponDiscount: { type: Number, default: 0 },
  walletAmountUsed: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  paymentMethod: { type: String, enum: ['online', 'wallet', 'cash'], default: 'cash' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paymentId: { type: String },
  scheduledFor: { type: Date },
  isScheduled: { type: Boolean, default: false },
  specialInstructions: { type: String },
  cancelReason: { type: String },
  estimatedTime: { type: Number, default: 15 }, // minutes
  timeline: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],
  rating: { type: Number, min: 1, max: 5 },
  review: { type: String },
  isRated: { type: Boolean, default: false }
}, { timestamps: true });

// Auto-generate order number
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `CE${Date.now().toString().slice(-6)}${(count + 1).toString().padStart(3, '0')}`;
  }
  next();
});

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ vendorId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

module.exports = mongoose.model('Order', orderSchema);
