const express = require('express');
const {
  getWarehouses,
  getWarehouse,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse
} = require('../controllers/warehouses');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router
  .route('/')
  .get(getWarehouses) // Publicly accessible for Registration dropdown
  .post(protect, authorize('Inventory Manager'), createWarehouse);

router
  .route('/:id')
  .get(protect, getWarehouse)
  .put(protect, authorize('Inventory Manager'), updateWarehouse)
  .delete(protect, authorize('Inventory Manager'), deleteWarehouse);

module.exports = router;
