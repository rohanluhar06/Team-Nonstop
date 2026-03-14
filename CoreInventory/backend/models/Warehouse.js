const mongoose = require('mongoose');

const warehouseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a warehouse name'],
    unique: true,
    trim: true,
  },
  location: {
    type: String,
    required: [true, 'Please add a location'],
  },
  description: {
    type: String,
  },
}, { timestamps: true });

module.exports = mongoose.model('Warehouse', warehouseSchema);
