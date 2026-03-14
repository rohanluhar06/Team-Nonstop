const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true,
  },
  sku: {
    type: String,
    required: [true, 'Please add a SKU or Product Code'],
    unique: true,
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
  },
  unit: {
    type: String,
    required: [true, 'Please specify unit of measure (e.g., pcs, kg, boxes)'],
    default: 'pcs',
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
  },
  reorderLevel: {
    type: Number,
    default: 0,
  },
  unitCost: {
    type: Number,
    default: 0,
  },
  inventoryValue: {
    type: Number,
    default: 0,
  },
  warehouse: {
    type: mongoose.Schema.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Please assign to a default warehouse'],
  },
}, { timestamps: true });

// Performance indexes
productSchema.index({ sku: 1 }, { unique: true });
productSchema.index({ warehouse: 1 });
productSchema.index({ stock: 1 });
productSchema.index({ category: 1 });

module.exports = mongoose.model('Product', productSchema);
