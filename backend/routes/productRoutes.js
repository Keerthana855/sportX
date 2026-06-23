const express = require('express');
const router  = express.Router();
const {
  getProducts,
  getFeaturedProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages
} = require('../controllers/productController');
const {
  getProductReviews,
  createReview,
  deleteReview
} = require('../controllers/reviewController');
const { protect, admin } = require('../middleware/authMiddleware');
const { upload }         = require('../middleware/uploadMiddleware');

// Public
router.get('/',           getProducts);
router.get('/featured',   getFeaturedProducts);
router.get('/:id',        getProduct);

// Admin
router.post('/',          protect, admin, createProduct);
router.put('/:id',        protect, admin, updateProduct);
router.delete('/:id',     protect, admin, deleteProduct);
router.post('/:id/upload', protect, admin, upload.array('images', 5), uploadProductImages);

// Reviews
router.get('/:productId/reviews',            getProductReviews);
router.post('/:productId/reviews',           protect, createReview);
router.delete('/:productId/reviews/:reviewId', protect, deleteReview);

module.exports = router;
