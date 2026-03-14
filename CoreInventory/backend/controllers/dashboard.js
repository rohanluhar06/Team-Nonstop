const Product = require('../models/Product');
const Transaction = require('../models/Transaction');

// @desc    Get dashboard KPIs
// @route   GET /api/dashboard
// @access  Private
exports.getDashboardData = async (req, res) => {
  try {
    // Build the query context depending on the user role
    let baseQuery = {};
    if (req.user.role === 'Warehouse Staff' && req.user.warehouse) {
      baseQuery.warehouse = req.user.warehouse;
    }

    const totalProducts = await Product.countDocuments(baseQuery);
    
    const lowStockProducts = await Product.find({ ...baseQuery, $expr: { $and: [ { $lte: ["$stock", "$reorderLevel"] }, { $gt: ["$stock", 0] } ] } }).populate('warehouse', 'name location');
    const outOfStockProducts = await Product.find({ ...baseQuery, stock: 0 }).populate('warehouse', 'name location');

    const lowStockItems = lowStockProducts.length;
    const outOfStockItems = outOfStockProducts.length;

    // Optional: Could scope this total inventory value to warehouse, but generally it's a global metric.
    // If the staff needs to see only their warehouse value, we scope it here.
    const aggregateQuery = baseQuery.warehouse ? [{ $match: { warehouse: baseQuery.warehouse } }] : [];
    const totalStockVal = await Product.aggregate([
      ...aggregateQuery,
      { $group: { _id: null, totalValue: { $sum: "$inventoryValue" } } }
    ]);
    const totalInventoryValue = totalStockVal[0] ? totalStockVal[0].totalValue : 0;

    const topValueProducts = await Product.find(baseQuery).sort('-inventoryValue').limit(5).select('name sku inventoryValue');

    const categoryValueAggregation = await Product.aggregate([
      ...aggregateQuery,
      { $group: { _id: "$category", value: { $sum: "$inventoryValue" }, count: { $sum: 1 } } }
    ]);
    const categoryValue = categoryValueAggregation.map(cat => ({ name: cat._id, value: cat.value }));

    // Generate historical inventoryValueTrend
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Apply Transfer exclusion so transfers don't inflate value
    let trendMatch = { status: 'Done', createdAt: { $gte: sevenDaysAgo }, type: { $ne: 'Transfer' } };
    
    // If Staff view, filter trend by transactions impacting their location
    if (baseQuery.warehouse) {
      trendMatch = {
        ...trendMatch,
        $or: [
          { sourceLocation: baseQuery.warehouse },
          { destinationLocation: baseQuery.warehouse }
        ]
      }
    }
    
    const trendAggregation = await Transaction.aggregate([
      { $match: trendMatch },
      { $lookup: { from: 'products', localField: 'product', foreignField: '_id', as: 'prod' } },
      { $unwind: '$prod' },
      { $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          change: {
            $sum: {
              $multiply: [
                "$quantity",
                { $ifNull: ["$prod.unitCost", 0] },
                { $cond: [{ $eq: ["$type", "Delivery"] }, -1, { $cond: [{ $in: ["$type", ["Receipt", "Adjustment"]] }, 1, 0] }] }
              ]
            }
          }
      }},
      { $sort: { _id: -1 } }
    ]);

    let runningValue = totalInventoryValue;
    const inventoryValueTrend = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      inventoryValueTrend.unshift({ date: dateStr, value: runningValue });
      const dayChange = trendAggregation.find(t => t._id === dateStr);
      if (dayChange) runningValue -= dayChange.change;
    }

    // Enhance low stock with reorder suggestions
    const processSuggestions = (products) => products.map(p => {
      const suggestedReorder = Math.max((p.reorderLevel * 2) - p.stock, p.reorderLevel);
      return { ...p.toObject(), suggestedReorder };
    });

    const lowStockProductsWithSuggestions = processSuggestions(lowStockProducts);
    const outOfStockProductsWithSuggestions = processSuggestions(outOfStockProducts);

    // Dedicated lowStockAlerts array combining both low and out-of-stock
    const lowStockAlerts = [...outOfStockProductsWithSuggestions, ...lowStockProductsWithSuggestions].map(p => ({
      productId: p._id,
      name: p.name,
      stock: p.stock,
      reorderLevel: p.reorderLevel,
      suggestedReorder: p.suggestedReorder,
      warehouse: p.warehouse?.name || 'Unassigned'
    }));

    let transactionBaseQuery = {};
    if (baseQuery.warehouse) {
       transactionBaseQuery = {
         $or: [
           { sourceLocation: baseQuery.warehouse },
           { destinationLocation: baseQuery.warehouse }
         ]
       };
    }

    // Fetch pending operations (Draft or Ready)
    const pendingReceipts = await Transaction.countDocuments({ ...transactionBaseQuery, type: 'Receipt', status: { $in: ['Draft', 'Ready'] } });
    const pendingDeliveries = await Transaction.countDocuments({ ...transactionBaseQuery, type: 'Delivery', status: { $in: ['Draft', 'Ready'] } });
    const pendingMoves = await Transaction.countDocuments({ ...transactionBaseQuery, type: 'Transfer', status: { $in: ['Draft', 'Ready'] } });

    // Status counts
    const draftCount = await Transaction.countDocuments({ ...transactionBaseQuery, status: 'Draft' });
    const readyCount = await Transaction.countDocuments({ ...transactionBaseQuery, status: 'Ready' });
    const doneCount = await Transaction.countDocuments({ ...transactionBaseQuery, status: 'Done' });

    // Today's boundaries
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const todayReceipts = await Transaction.countDocuments({ ...transactionBaseQuery, type: 'Receipt', status: 'Done', updatedAt: { $gte: startOfToday, $lte: endOfToday } });
    const todayDeliveries = await Transaction.countDocuments({ ...transactionBaseQuery, type: 'Delivery', status: 'Done', updatedAt: { $gte: startOfToday, $lte: endOfToday } });
    const todayTransfers = await Transaction.countDocuments({ ...transactionBaseQuery, type: 'Transfer', status: 'Done', updatedAt: { $gte: startOfToday, $lte: endOfToday } });
    const todayAdjustments = await Transaction.countDocuments({ ...transactionBaseQuery, type: 'Adjustment', status: 'Done', updatedAt: { $gte: startOfToday, $lte: endOfToday } });

    const recentActivity = await Transaction.find(transactionBaseQuery)
      .sort('-createdAt')
      .limit(5)
      .populate('product', 'name')
      .populate('performedBy', 'username');

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        lowStockItems,
        outOfStockItems,
        totalStock: totalInventoryValue,
        totalInventoryValue,
        lowStockProducts: lowStockProductsWithSuggestions,
        outOfStockProducts: outOfStockProductsWithSuggestions,
        lowStockAlerts,
        inventoryValueTrend,
        topValueProducts,
        categoryValue,
        pendingReceipts,
        pendingDeliveries,
        pendingMoves,
        statusCounts: {
          draft: draftCount,
          ready: readyCount,
          done: doneCount
        },
        todayActivity: {
          receipts: todayReceipts,
          deliveries: todayDeliveries,
          transfers: todayTransfers,
          adjustments: todayAdjustments
        },
        recentActivity
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
