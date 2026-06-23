const Review       = require('../models/Review');
const Product      = require('../models/Product');
const Order        = require('../models/Order');
const asyncHandler = require('express-async-handler');

// @desc    Get reviews for a product
// @route   GET /api/products/:productId/reviews
// @access  Public
exports.getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });
  res.json(reviews);
});

// @desc    Create or update a review
// @route   POST /api/products/:productId/reviews
// @access  Private
exports.createReview = asyncHandler(async (req, res) => {
  const { rating, title, comment } = req.body;
  const productId = req.params.productId;

  const product = await Product.findById(productId);
  if (!product) { res.status(404); throw new Error('Product not found'); }

  // Check if user purchased the product
  const hasPurchased = await Order.findOne({
    user: req.user._id,
    'orderItems.product': productId,
    isPaid: true
  });
  // Uncomment to enforce purchase before review:
  // if (!hasPurchased) { res.status(403); throw new Error('You can only review products you have purchased'); }

  const existingReview = await Review.findOne({ user: req.user._id, product: productId });
  if (existingReview) {
    existingReview.rating  = rating;
    existingReview.title   = title;
    existingReview.comment = comment;
    await existingReview.save();
    return res.json(existingReview);
  }

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating,
    title,
    comment
  });

  res.status(201).json(review);
});

// @desc    Delete review
// @route   DELETE /api/products/:productId/reviews/:reviewId
// @access  Private
exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) { res.status(404); throw new Error('Review not found'); }

  if (
    review.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Not authorized');
  }

  await review.remove();
  res.json({ message: 'Review removed' });
});
