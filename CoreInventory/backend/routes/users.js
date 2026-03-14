const express = require('express');
const {
  getUsers,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/users');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

// All user management routes require Inventory Manager access
router.use(protect);
router.use(authorize('Inventory Manager'));

router
  .route('/')
  .get(getUsers)
  .post(createUser);

router
  .route('/:id')
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;
