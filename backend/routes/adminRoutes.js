const express = require('express');
const router  = express.Router();
const {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getLowStockProducts
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// All admin routes require auth + admin role
router.use(protect, admin);

router.get('/stats',                    getDashboardStats);
router.get('/orders',                   getAllOrders);
router.put('/orders/:id/status',        updateOrderStatus);
router.get('/users',                    getAllUsers);
router.get('/users/:id',                getUserById);
router.put('/users/:id',                updateUser);
router.delete('/users/:id',             deleteUser);
router.get('/products/low-stock',       getLowStockProducts);

module.exports = router;
