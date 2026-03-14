const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.ObjectId,
    ref: 'Product',
    required: true,
  },
  type: {
    type: String,
    enum: ['Receipt', 'Delivery', 'Transfer', 'Adjustment'],
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  sourceLocation: {
    type: mongoose.Schema.ObjectId,
    ref: 'Warehouse',
    // Required for Transfer and Delivery
  },
  destinationLocation: {
    type: mongoose.Schema.ObjectId,
    ref: 'Warehouse',
    // Required for Transfer and Receipt
  },
  status: {
    type: String,
    enum: ['Draft', 'Ready', 'Done', 'Cancelled'],
    default: 'Draft',
  },
  partyName: {
    type: String, // To store Vendor (for Receipts) or Customer (for Deliveries)
  },
  performedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  notes: {
    type: String,
  },
  approvedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
  },
  approvedAt: Date,
}, { timestamps: true });

// Performance indexes
transactionSchema.index({ product: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ sourceLocation: 1 });
transactionSchema.index({ destinationLocation: 1 });
transactionSchema.index({ status: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
