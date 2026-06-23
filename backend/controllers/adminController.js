const User         = require('../models/User');
const Product      = require('../models/Product');
const Order        = require('../models/Order');
const asyncHandler = require('express-async-handler');

// @desc    Admin dashboard stats
// @route   GET /api/admin/stats
// @access  Admin
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalProducts, orders] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.find()
  ]);

  const totalOrders   = orders.length;
  const totalRevenue  = orders
    .filter((o) => o.isPaid)
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const pendingOrders = orders.filter((o) => o.orderStatus === 'Pending').length;
  const recentOrders  = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email');

  // Monthly revenue (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const monthlyRevenue = await Order.aggregate([
    { $match: { isPaid: true, createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { $month: '$createdAt' },
        revenue: { $sum: '$totalPrice' },
        count:   { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  res.json({
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue,
    pendingOrders,
    recentOrders,
    monthlyRevenue
  });
});

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Admin
exports.getAllOrders = asyncHandler(async (req, res) => {
  const page     = Number(req.query.page) || 1;
  const pageSize = Number(req.query.limit) || 20;
  const filter   = {};
  if (req.query.status) filter.orderStatus = req.query.status;

  const total  = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({ orders, page, pages: Math.ceil(total / pageSize), total });
});

// @desc    Update order status (Admin)
// @route   PUT /api/admin/orders/:id/status
// @access  Admin
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  order.orderStatus = orderStatus || order.orderStatus;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (orderStatus === 'Delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }

  const updated = await order.save();
  res.json(updated);
});

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Admin
exports.getAllUsers = asyncHandler(async (req, res) => {
  const page     = Number(req.query.page) || 1;
  const pageSize = Number(req.query.limit) || 20;
  const keyword  = req.query.keyword
    ? { name: { $regex: req.query.keyword, $options: 'i' } }
    : {};

  const total = await User.countDocuments(keyword);
  const users = await User.find(keyword)
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({ users, page, pages: Math.ceil(total / pageSize), total });
});

// @desc    Get user by ID (Admin)
// @route   GET /api/admin/users/:id
// @access  Admin
exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) { res.status(404); throw new Error('User not found'); }
  res.json(user);
});

// @desc    Update user role/status (Admin)
// @route   PUT /api/admin/users/:id
// @access  Admin
exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  if (user._id.toString() === req.user._id.toString()) {
    res.status(400); throw new Error('Cannot modify your own admin account via this route');
  }

  user.name     = req.body.name     || user.name;
  user.email    = req.body.email    || user.email;
  user.role     = req.body.role     || user.role;
  user.isActive = req.body.isActive !== undefined ? req.body.isActive : user.isActive;

  const updated = await user.save();
  res.json({ _id: updated._id, name: updated.name, email: updated.email, role: updated.role, isActive: updated.isActive });
});

// @desc    Delete user (Admin)
// @route   DELETE /api/admin/users/:id
// @access  Admin
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  if (user._id.toString() === req.user._id.toString()) {
    res.status(400); throw new Error('Cannot delete your own account');
  }
  await user.deleteOne();
  res.json({ message: 'User removed' });
});

// @desc    Get low stock products (Admin)
// @route   GET /api/admin/products/low-stock
// @access  Admin
exports.getLowStockProducts = asyncHandler(async (req, res) => {
  const threshold = Number(req.query.threshold) || 5;
  const products  = await Product.find({ stock: { $lte: threshold } }).sort({ stock: 1 });
  res.json(products);
});
