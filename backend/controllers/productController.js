const Product      = require('../models/Product');
const asyncHandler = require('express-async-handler');

// @desc    Get all products with search, filter, sort, pagination
// @route   GET /api/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res) => {
  const pageSize = Math.min(Number(req.query.limit) || 12, 50);
  const page     = Number(req.query.page) || 1;

  const filter = {};
  if (req.query.keyword)  filter.name     = { $regex: req.query.keyword, $options: 'i' };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.brand)    filter.brand    = { $regex: req.query.brand, $options: 'i' };
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }
  if (req.query.inStock === 'true') filter.stock = { $gt: 0 };

  const sortMap = {
    'price-asc':  { price: 1 },
    'price-desc': { price: -1 },
    'rating':     { ratings: -1 },
    'newest':     { createdAt: -1 },
    'popular':    { numReviews: -1 }
  };
  const sort = sortMap[req.query.sort] || { createdAt: -1 };

  const count    = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort(sort)
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  // Unique brands and categories for filter sidebar
  const brands     = await Product.distinct('brand', filter.category ? { category: filter.category } : {});
  const categories = await Product.distinct('category');

  res.json({
    products,
    page,
    pages: Math.ceil(count / pageSize),
    total: count,
    brands,
    categories
  });
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true }).limit(8);
  res.json(products);
});

// @desc    Get single product by ID or slug
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = asyncHandler(async (req, res) => {
  const query = /^[0-9a-fA-F]{24}$/.test(req.params.id)
    ? { _id: req.params.id }
    : { slug: req.params.id };

  const product = await Product.findOne(query);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

// @desc    Create product (Admin)
// @route   POST /api/products
// @access  Admin
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
// @access  Admin
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Admin
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json({ message: 'Product removed' });
});

// @desc    Upload product images (Admin)
// @route   POST /api/products/:id/upload
// @access  Admin
exports.uploadProductImages = asyncHandler(async (req, res) => {
  const { uploadToCloudinary } = require('../middleware/uploadMiddleware');
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }

  const uploadedImages = [];
  for (const file of req.files) {
    const result = await uploadToCloudinary(file.buffer, 'sportx/products');
    uploadedImages.push({ url: result.secure_url, public_id: result.public_id });
  }

  product.images = [...product.images, ...uploadedImages];
  await product.save();
  res.json(product);
});
