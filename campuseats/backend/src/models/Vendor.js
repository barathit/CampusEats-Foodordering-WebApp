const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shopName: { type: String, required: true, trim: true },
  description: { type: String },
  logo: { type: String, default: '' },
  coverImage: { type: String, default: '' },
  category: { type: String, required: true },
  location: { type: String },
  openingTime: { type: String, default: '08:00' },
  closingTime: { type: String, default: '20:00' },
  isOpen: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  commissionRate: { type: Number, default: 5 },
  totalRating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  avgRating: { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  tags: [String],
  deliveryTime: { type: String, default: '10-15 mins' },
  minOrder: { type: Number, default: 0 },
  college: { type: String },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountName: String
  }
}, { timestamps: true });

vendorSchema.virtual('rating').get(function() {
  return this.ratingCount > 0 ? (this.totalRating / this.ratingCount).toFixed(1) : 0;
});

module.exports = mongoose.model('Vendor', vendorSchema);
