const express = require('express');
const { getDashboardData } = require('../controllers/dashboard');

const router = express.Router();
const { protect } = require('../middleware/auth');

router.get('/', protect, getDashboardData);

module.exports = router;
