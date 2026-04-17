const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number },
  image: { type: String, default: '' },
  category: { type: String, required: true },
  subCategory: { type: String },
  isAvailable: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isVeg: { type: Boolean, default: true },
  isSpicy: { type: Boolean, default: false },
  preparationTime: { type: Number, default: 10 }, // minutes
  totalRating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  avgRating: { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },
  tags: [String],
  allergens: [String],
  nutritionInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
  },
  variants: [{
    name: String,
    price: Number,
    isAvailable: Boolean
  }],
  addons: [{
    name: String,
    price: Number
  }]
}, { timestamps: true });

productSchema.index({ vendorId: 1, category: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
