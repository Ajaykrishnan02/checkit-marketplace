const express = require('express');
const router = express.Router();

// ==========================================
// 🔒 SECURITY GATEWAY MIDDLEWARE
// ==========================================
const { protect } = require('../middleware/authMiddleware');

// ==========================================
// 📥 UNIFIED CONTROLLER IMPORTS
// ==========================================
const { 
  registerUser, 
  loginUser, 
  updateUserProfile, 
  loginAdmin,
  toggleFavorite, 
  addToCart, 
  removeFromCart,
  clearCart, 
  getProductMessages, 
  sendProductMessage,
  getUserConversations 
} = require('../controllers/authController');

// ==========================================
// 👤 USER PROFILE & AUTHENTICATION
// ==========================================
// Handles direct profile instantiation with pure client-side mock statuses
router.post('/register', registerUser);
router.post('/login', loginUser);
router.put('/profile', protect, updateUserProfile);
router.post('/admin-login', loginAdmin);

// ==========================================
// 🛍️ MARKETPLACE ACTIONS (FAVORITES & CART)
// ==========================================
router.post('/favorite', protect, toggleFavorite);
router.post('/cart', protect, addToCart);
router.delete('/cart/:productId', protect, removeFromCart);

// ==========================================
// 🛒 SECURE CHECKOUT GATEWAY ROUTE
// ==========================================
// Matches: POST http://localhost:5000/api/auth/checkout
router.post('/checkout', protect, clearCart);

// ==========================================
// 💬 NEGOTIATION PORTALS (LIVE MESSAGING)
// ==========================================
router.get('/messages/:productId/:sellerId', protect, getProductMessages);
router.post('/messages', protect, sendProductMessage);
router.get('/conversations', protect, getUserConversations);

module.exports = router;