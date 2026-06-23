const express = require('express');
const router  = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  createPaymentIntent,
  updateOrderToPaid,
  cancelOrder
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.post('/',               protect, createOrder);
router.get('/myorders',        protect, getMyOrders);
router.get('/:id',             protect, getOrderById);
router.post('/:id/pay/stripe', protect, createPaymentIntent);
router.put('/:id/pay',         protect, updateOrderToPaid);
router.put('/:id/cancel',      protect, cancelOrder);

module.exports = router;
