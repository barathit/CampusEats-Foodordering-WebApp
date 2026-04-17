const Product = require('../models/Product');
const Vendor = require('../models/Vendor');

const getProducts = async (req, res, next) => {
  try {
    const { vendorId, category, search, isVeg, page = 1, limit = 20 } = req.query;
    const query = { isAvailable: true };

    if (vendorId) query.vendorId = vendorId;
    if (category && category !== 'All') query.category = category;
    if (isVeg === 'true') query.isVeg = true;
    if (search) query.$text = { $search: search };

    const skip = (page - 1) * limit;
    const products = await Product.find(query)
      .populate('vendorId', 'shopName logo isOpen avgRating')
      .sort({ isFeatured: -1, totalOrders: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments(query);
    res.json({ success: true, products, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('vendorId', 'shopName logo isOpen');
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(403).json({ error: 'Vendor profile not found' });

    const product = await Product.create({ ...req.body, vendorId: vendor._id });
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // Check ownership unless admin
    if (req.user.role !== 'admin') {
      const vendor = await Vendor.findOne({ userId: req.user._id });
      if (!vendor || product.vendorId.toString() !== vendor._id.toString()) {
        return res.status(403).json({ error: 'Not authorized' });
      }
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, product: updated });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (req.user.role !== 'admin') {
      const vendor = await Vendor.findOne({ userId: req.user._id });
      if (!vendor || product.vendorId.toString() !== vendor._id.toString()) {
        return res.status(403).json({ error: 'Not authorized' });
      }
    }

    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

const getVendorProducts = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    const products = await Product.find({ vendorId: vendor._id }).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

const toggleAvailability = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    product.isAvailable = !product.isAvailable;
    await product.save();
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getVendorProducts, toggleAvailability };
