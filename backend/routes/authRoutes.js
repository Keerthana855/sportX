const express = require('express');
const router  = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile,
  toggleWishlist,
  addAddress,
  deleteAddress
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login',    login);
router.get('/profile',   protect, getProfile);
router.put('/profile',   protect, updateProfile);
router.put('/wishlist/:productId', protect, toggleWishlist);
router.post('/addresses',         protect, addAddress);
router.delete('/addresses/:id',   protect, deleteAddress);

module.exports = router;
