const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Warehouse = require('../models/Warehouse');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // 1. Clear existing data (optional, but good for clean demo)
    await Transaction.deleteMany({});
    await Product.deleteMany({});
    await Warehouse.deleteMany({});
    
    // We keep Users as they might have existing login sessions, but you can clear them too if needed.
    // await User.deleteMany({ email: { $ne: 'admin@coreinventory.com' } });

    console.log('Clearing old records...');

    // 2. Create Warehouses
    const warehouses = await Warehouse.create([
      { name: 'Main Warehouse', location: 'New York, NY', description: 'Primary distribution center' },
      { name: 'Secondary Warehouse', location: 'Chicago, IL', description: 'Regional overflow facility' },
      { name: 'West Coast Hub', location: 'Los Angeles, CA', description: 'Logistics hub for western region' }
    ]);
    console.log('Warehouses created.');

    // 3. Find a user to perform transactions
    const admin = await User.findOne({ role: 'Inventory Manager' }) || await User.findOne({});
    if (!admin) {
      console.error('No user found to assign transactions. Please register an account first.');
      process.exit(1);
    }

    // 4. Create Products
    const products = await Product.create([
      {
        name: 'MacBook Pro 16"',
        sku: 'LAP-MBP-16',
        category: 'Electronics',
        unit: 'pcs',
        stock: 45,
        reorderLevel: 20,
        unitCost: 180000,
        inventoryValue: 45 * 180000,
        warehouse: warehouses[0]._id
      },
      {
        name: 'Dell UltraSharp 27"',
        sku: 'MON-DELL-27',
        category: 'Electronics',
        unit: 'pcs',
        stock: 12,
        reorderLevel: 15, // Low stock!
        unitCost: 45000,
        inventoryValue: 12 * 45000,
        warehouse: warehouses[0]._id
      },
      {
        name: 'Logitech MX Master 3S',
        sku: 'ACC-MXM-3S',
        category: 'Accessories',
        unit: 'pcs',
        stock: 85,
        reorderLevel: 30,
        unitCost: 8500,
        inventoryValue: 85 * 8500,
        warehouse: warehouses[1]._id
      },
      {
        name: 'Thunderbolt 4 Dock',
        sku: 'ACC-TB4-DOCK',
        category: 'Accessories',
        unit: 'pcs',
        stock: 0, // Out of stock!
        reorderLevel: 10,
        unitCost: 15000,
        inventoryValue: 0,
        warehouse: warehouses[1]._id
      },
      {
        name: 'Ergonomic Office Chair',
        sku: 'FUR-CHAIR-ERG',
        category: 'Furniture',
        unit: 'pcs',
        stock: 8,
        reorderLevel: 10, // Low stock!
        unitCost: 25000,
        inventoryValue: 8 * 25000,
        warehouse: warehouses[2]._id
      }
    ]);
    console.log('Products created.');

    // 5. Create Transactions
    await Transaction.create([
      {
        product: products[0]._id,
        type: 'Receipt',
        quantity: 50,
        destinationLocation: warehouses[0]._id,
        status: 'Done',
        partyName: 'Apple Inc.',
        performedBy: admin._id,
        approvedBy: admin._id,
        approvedAt: new Date(),
        notes: 'Initial stock intake'
      },
      {
        product: products[0]._id,
        type: 'Delivery',
        quantity: 5,
        sourceLocation: warehouses[0]._id,
        status: 'Done',
        partyName: 'Reliance Digital',
        performedBy: admin._id,
        approvedBy: admin._id,
        approvedAt: new Date(),
        notes: 'Bulk order shipment'
      },
      {
        product: products[1]._id,
        type: 'Receipt',
        quantity: 12,
        destinationLocation: warehouses[0]._id,
        status: 'Done',
        partyName: 'Dell Logistics',
        performedBy: admin._id,
        approvedBy: admin._id,
        approvedAt: new Date(),
        notes: 'Restock order'
      },
      {
        product: products[2]._id,
        type: 'Transfer',
        quantity: 20,
        sourceLocation: warehouses[0]._id,
        destinationLocation: warehouses[1]._id,
        status: 'Ready',
        performedBy: admin._id,
        notes: 'Moving stock to secondary location'
      }
    ]);
    console.log('Transactions created.');

    console.log('Seeding complete! 🚀');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
