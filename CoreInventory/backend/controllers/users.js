const User = require('../models/User');

// @desc    Get all users (Staff Management)
// @route   GET /api/users
// @access  Private (Inventory Manager)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().populate('warehouse', 'name location');
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Create new user (Direct Admin Creation)
// @route   POST /api/users
// @access  Private (Inventory Manager)
exports.createUser = async (req, res) => {
  try {
    const { username, email, password, role, warehouse } = req.body;
    
    // Explicit payload format protects against mass assignment
    const userPayload = {
      username,
      email,
      password,
      role
    };

    if (role === 'Warehouse Staff' && warehouse) {
      userPayload.warehouse = warehouse;
    }

    const user = await User.create(userPayload);
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Inventory Manager)
exports.updateUser = async (req, res) => {
  try {
    const { role, warehouse } = req.body;
    
    // Allow managers to re-assign or promote
    let updatePayload = { role };
    if (role === 'Warehouse Staff') {
      updatePayload.warehouse = warehouse || null; 
    } else {
       updatePayload.$unset = { warehouse: 1 }; // Remove warehouse if promoted to manager
    }

    const user = await User.findByIdAndUpdate(req.params.id, updatePayload, {
      new: true,
      runValidators: true
    }).populate('warehouse', 'name location');

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Inventory Manager)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
