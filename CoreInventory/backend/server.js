const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB(); // Requires MONGODB_URI in .env

// Route files
const auth = require('./routes/auth');
const products = require('./routes/products');
const warehouses = require('./routes/warehouses');
const inventory = require('./routes/inventory');
const dashboard = require('./routes/dashboard');
const users = require('./routes/users');
const suppliers = require('./routes/suppliers');

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Mount routers
app.use('/api/auth', auth);
app.use('/api/products', products);
app.use('/api/warehouses', warehouses);
app.use('/api/inventory', inventory);
app.use('/api/dashboard', dashboard);
app.use('/api/users', users);
app.use('/api/suppliers', suppliers);

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running on port ${PORT}`));
