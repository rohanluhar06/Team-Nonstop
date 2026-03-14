const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
// @access  Private
exports.getProducts = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Warehouse Staff' && req.user.warehouse) {
      query.warehouse = req.user.warehouse;
    }

    const products = await Product.find(query).populate('warehouse', 'name location');
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('warehouse', 'name location');
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Inventory Manager)
exports.createProduct = async (req, res) => {
  try {
    let payload = { ...req.body };
    // Calculate inventoryValue if unitCost and stock are provided
    payload.inventoryValue = (payload.stock || 0) * (payload.unitCost || 0);

    const product = await Product.create(payload);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Inventory Manager)
exports.updateProduct = async (req, res) => {
  try {
    let payload = { ...req.body };
    const existingProduct = await Product.findById(req.params.id);
    if (!existingProduct) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const stock = payload.stock !== undefined ? payload.stock : existingProduct.stock;
    const unitCost = payload.unitCost !== undefined ? payload.unitCost : existingProduct.unitCost;
    payload.inventoryValue = stock * unitCost;

    const product = await Product.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Inventory Manager)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
