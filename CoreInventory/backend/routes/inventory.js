const express = require('express');
const {
  getTransactions,
  createReceipt,
  createDelivery,
  createTransfer,
  createAdjustment,
  updateTransactionStatus
} = require('../controllers/inventory');

const router = express.Router();
const { protect } = require('../middleware/auth');

router.get('/', protect, getTransactions);
router.post('/receipts', protect, createReceipt);
router.post('/deliveries', protect, createDelivery);
router.post('/transfers', protect, createTransfer);
router.post('/adjustments', protect, createAdjustment);
router.put('/:id/status', protect, updateTransactionStatus);

module.exports = router;
