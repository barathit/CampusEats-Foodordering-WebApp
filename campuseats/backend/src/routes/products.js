const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getProducts, getProduct, createProduct, updateProduct,
  deleteProduct, getVendorProducts, toggleAvailability
} = require('../controllers/productController');

router.get('/', getProducts);
router.get('/my-products', protect, authorize('vendor'), getVendorProducts);
router.post('/', protect, authorize('vendor'), createProduct);
router.get('/:id', getProduct);
router.put('/:id', protect, authorize('vendor', 'admin'), updateProduct);
router.delete('/:id', protect, authorize('vendor', 'admin'), deleteProduct);
router.put('/:id/toggle', protect, authorize('vendor'), toggleAvailability);

module.exports = router;
