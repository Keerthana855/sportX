const Order        = require('../models/Order');
const Product      = require('../models/Product');
const asyncHandler = require('express-async-handler');

let stripe;
try {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
} catch (e) {
  console.log('Stripe not configured');
}

// @desc    Place new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = asyncHandler(async (req, res) => {
  const {
    orderItems, shippingAddress, paymentMethod,
    itemsPrice, shippingPrice, taxPrice, totalPrice
  } = req.body;

  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice
  });

  // Decrement stock
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity }
    });
  }

  res.status(201).json(order);
});

// @desc    Get logged-in user's orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Allow admin or the order owner
  if (
    req.user.role !== 'admin' &&
    order.user._id.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized');
  }

  res.json(order);
});

// @desc    Create Stripe payment intent
// @route   POST /api/orders/:id/pay/stripe
// @access  Private
exports.createPaymentIntent = asyncHandler(async (req, res) => {
  if (!stripe) {
    res.status(400);
    throw new Error('Stripe is not configured');
  }

  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(order.totalPrice * 100),
    currency: 'inr',
    metadata: { orderId: order._id.toString() }
  });

  res.json({ clientSecret: paymentIntent.client_secret });
});

// @desc    Mark order as paid
// @route   PUT /api/orders/:id/pay
// @access  Private
exports.updateOrderToPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  order.isPaid      = true;
  order.paidAt      = Date.now();
  order.orderStatus = 'Processing';
  order.paymentResult = {
    id:          req.body.id,
    status:      req.body.status,
    update_time: req.body.update_time,
    email_address: req.body.email_address
  };

  const updated = await order.save();
  res.json(updated);
});

// @desc    Cancel order (user)
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }
  if (['Shipped', 'Delivered'].includes(order.orderStatus)) {
    res.status(400); throw new Error('Cannot cancel shipped/delivered orders');
  }

  // Restore stock
  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  order.orderStatus = 'Cancelled';
  await order.save();
  res.json(order);
});
