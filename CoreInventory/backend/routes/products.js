const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/products');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router
  .route('/')
  .get(protect, getProducts)
  .post(protect, authorize('Inventory Manager'), createProduct);

router
  .route('/:id')
  .get(protect, getProduct)
  .put(protect, authorize('Inventory Manager'), updateProduct)
  .delete(protect, authorize('Inventory Manager'), deleteProduct);

module.exports = router;
