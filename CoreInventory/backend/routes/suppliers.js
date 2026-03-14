const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/suppliers');

router.route('/').get(protect, getSuppliers).post(protect, createSupplier);
router.route('/:id').put(protect, updateSupplier).delete(protect, deleteSupplier);

module.exports = router;
