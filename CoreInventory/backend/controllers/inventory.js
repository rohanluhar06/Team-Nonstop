const Product = require('../models/Product');
const Transaction = require('../models/Transaction');

// Helper to execute stock updates and log transaction
const processTransaction = async (data, res) => {
  const { product, type, quantity, sourceLocation, destinationLocation, notes, performedBy, partyName } = data;

  try {
    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Determine initial status based on type. Adjustments go straight to 'Done', others start as 'Draft'.
    const initialStatus = type === 'Adjustment' ? 'Done' : 'Draft';

    if (initialStatus === 'Done') {
      if (type === 'Delivery' && productDoc.stock < quantity) {
        return res.status(400).json({ success: false, error: 'Insufficient stock' });
      }
      if (type === 'Transfer' && productDoc.stock < quantity) {
        return res.status(400).json({ success: false, error: 'Insufficient stock in source warehouse' });
      }

      // Update stock
      if (type === 'Receipt') {
        productDoc.stock += quantity;
      } else if (type === 'Delivery') {
        productDoc.stock -= quantity;
      } else if (type === 'Adjustment') {
        productDoc.stock += quantity; 
      }
      await productDoc.save();
    }

    // In a real system, Transfer between warehouses would track stock per warehouse.
    // Here, product has only a *default* warehouse, or total system stock.
    // Since user request says "Warehouse fields..." and "Product warehouse: default warehouse", 
    // the total stock is on Product. A more complex system would have a ProductWarehouse relationship.
    // For now we just log the transfer and assume total stock is same, or update the product's primary location if needed.

    const transactionPayload = {
      product,
      type,
      quantity: Math.abs(quantity),
      notes,
      partyName,
      performedBy,
      status: initialStatus
    };

    if (sourceLocation) transactionPayload.sourceLocation = sourceLocation;
    if (destinationLocation) transactionPayload.destinationLocation = destinationLocation;

    const transaction = await Transaction.create(transactionPayload);

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update transaction status
// @route   PUT /api/inventory/:id/status
// @access  Private
exports.updateTransactionStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }

    if (transaction.status === 'Done' || transaction.status === 'Cancelled') {
      return res.status(400).json({ success: false, error: `Cannot update transaction in ${transaction.status} status` });
    }

    if (req.user.role !== 'Inventory Manager') {
      return res.status(403).json({ success: false, error: 'Only Inventory Managers can approve operations' });
    }

    // Validate status transition strictly
    const allowedTransitions = {
      Draft: ['Ready', 'Cancelled'],
      Ready: ['Done', 'Draft', 'Cancelled'],
    };

    if (!allowedTransitions[transaction.status]?.includes(status)) {
       return res.status(400).json({ success: false, error: `Invalid transition from ${transaction.status} to ${status}` });
    }

    // If transitioning to 'Done', perform stock updates
    if (status === 'Done') {
      const productDoc = await Product.findById(transaction.product);
      if (!productDoc) {
        return res.status(404).json({ success: false, error: 'Product not found' });
      }

      if (transaction.type === 'Delivery' && productDoc.stock < transaction.quantity) {
        return res.status(400).json({ success: false, error: 'Insufficient stock for delivery' });
      }
      if (transaction.type === 'Transfer' && productDoc.stock < transaction.quantity) {
        return res.status(400).json({ success: false, error: 'Insufficient stock in source warehouse' });
      }

      if (transaction.type === 'Receipt') {
        productDoc.stock += transaction.quantity;
      } else if (transaction.type === 'Delivery') {
        productDoc.stock -= transaction.quantity;
      }
      // For Transfers, total system stock doesn't change since we only track a global total right now.
      
      // Update inventory value
      productDoc.inventoryValue = productDoc.stock * (productDoc.unitCost || 0);

      await productDoc.save();
    }

    transaction.status = status;

    // Audit trail: record who approved and when
    if (status === 'Done') {
      transaction.approvedBy = req.user._id;
      transaction.approvedAt = new Date();
    }

    await transaction.save();

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get all transactions
// @route   GET /api/inventory
// @access  Private
exports.getTransactions = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Warehouse Staff' && req.user.warehouse) {
      query = {
        $or: [
          { sourceLocation: req.user.warehouse },
          { destinationLocation: req.user.warehouse }
        ]
      };
    }

    const transactions = await Transaction.find(query)
      .populate('product', 'name sku')
      .populate('sourceLocation', 'name')
      .populate('destinationLocation', 'name')
      .populate('performedBy', 'username')
      .populate('approvedBy', 'username')
      .sort('-createdAt');
    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get single transaction
// @route   GET /api/inventory/:id
// @access  Private
exports.getTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('product', 'name sku')
      .populate('sourceLocation', 'name')
      .populate('destinationLocation', 'name')
      .populate('performedBy', 'username')
      .populate('approvedBy', 'username');
      
    if (!transaction) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }
    
    // Auth Check: if staff, ensure it belongs to their warehouse
    if (req.user.role === 'Warehouse Staff' && req.user.warehouse) {
      const wId = req.user.warehouse.toString();
      const match = (transaction.sourceLocation && transaction.sourceLocation._id.toString() === wId) ||
                    (transaction.destinationLocation && transaction.destinationLocation._id.toString() === wId);
      if (!match) {
        return res.status(403).json({ success: false, error: 'Not authorized for this warehouse location' });
      }
    }

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Create receipt
// @route   POST /api/inventory/receipts
// @access  Private
exports.createReceipt = (req, res) => {
  const data = { ...req.body, type: 'Receipt', performedBy: req.user.id };
  processTransaction(data, res);
};

// @desc    Create delivery
// @route   POST /api/inventory/deliveries
// @access  Private
exports.createDelivery = (req, res) => {
  const data = { ...req.body, type: 'Delivery', performedBy: req.user.id };
  processTransaction(data, res);
};

// @desc    Create transfer
// @route   POST /api/inventory/transfers
// @access  Private
exports.createTransfer = (req, res) => {
  const data = { ...req.body, type: 'Transfer', performedBy: req.user.id };
  processTransaction(data, res);
};

// @desc    Create adjustment
// @route   POST /api/inventory/adjustments
// @access  Private
exports.createAdjustment = async (req, res) => {
  // We assume frontend calculates difference and sends it as quantity, OR
  // frontend sends `countedQuantity` and we calculate:
  const { product, countedQuantity, warehouse, notes } = req.body;
  try {
    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    const difference = countedQuantity - productDoc.stock;
    
    const data = { 
      product, 
      type: 'Adjustment', 
      quantity: difference, 
      destinationLocation: warehouse,
      notes, 
      performedBy: req.user.id 
    };
    processTransaction(data, res);
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
