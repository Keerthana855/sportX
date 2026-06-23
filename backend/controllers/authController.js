const User          = require('../models/User');
const asyncHandler  = require('express-async-handler');
const generateToken = require('../utils/generateToken');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please provide name, email and password');
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('Email already registered');
  }

  const user = await User.create({ name, email, password });

  res.status(201).json({
    _id:    user._id,
    name:   user.name,
    email:  user.email,
    role:   user.role,
    avatar: user.avatar,
    token:  generateToken(user._id)
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email });

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(401);
    throw new Error('Account has been deactivated. Please contact support.');
  }

  res.json({
    _id:    user._id,
    name:   user.name,
    email:  user.email,
    role:   user.role,
    avatar: user.avatar,
    phone:  user.phone,
    token:  generateToken(user._id)
  });
});

// @desc    Get logged-in user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('wishlist', 'name images price discountPrice ratings slug');
  res.json(user);
});

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  user.name  = req.body.name  || user.name;
  user.email = req.body.email || user.email;
  user.phone = req.body.phone || user.phone;
  if (req.body.avatar) user.avatar = req.body.avatar;
  if (req.body.password) user.password = req.body.password;

  const updated = await user.save();

  res.json({
    _id:    updated._id,
    name:   updated.name,
    email:  updated.email,
    role:   updated.role,
    avatar: updated.avatar,
    phone:  updated.phone,
    token:  generateToken(updated._id)
  });
});

// @desc    Add/Remove from wishlist
// @route   PUT /api/auth/wishlist/:productId
// @access  Private
exports.toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const productId = req.params.productId;

  const idx = user.wishlist.findIndex((id) => id.toString() === productId);
  if (idx === -1) {
    user.wishlist.push(productId);
  } else {
    user.wishlist.splice(idx, 1);
  }

  await user.save();
  res.json({ wishlist: user.wishlist, message: idx === -1 ? 'Added to wishlist' : 'Removed from wishlist' });
});

// @desc    Add address
// @route   POST /api/auth/addresses
// @access  Private
exports.addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json(user.addresses);
});

// @desc    Delete address
// @route   DELETE /api/auth/addresses/:id
// @access  Private
exports.deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter(
    (addr) => addr._id.toString() !== req.params.id
  );
  await user.save();
  res.json(user.addresses);
});
