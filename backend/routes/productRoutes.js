const express = require('express');
const router = express.Router();
const { 
  getProducts, 
  createProduct, 
  getProductById, 
  getPendingProducts, 
  approveProduct, 
  deletePendingProduct,
  updateProduct,
  deleteProduct,
  getUserProducts
} = require('../controllers/productController');

// Unified destructuring middleware extraction
const { protect } = require('../middleware/authMiddleware'); 

// ==========================================
// 1. STATIC BASE PATHS (Must Sit on Top!)
// ==========================================
router.get('/', getProducts);
router.post('/', protect, createProduct);
router.get('/pending', getPendingProducts);

// 🍏 THE CRITICAL ROUTING FIX: 
// Moved above /:id dynamic traps so Express intercepts this string match correctly!
router.get('/user/my-listings', protect, getUserProducts);

// ==========================================
// 2. ADMINISTRATION STATIONS
// ==========================================
router.put('/:id/approve', approveProduct);
router.delete('/:id/reject', deletePendingProduct);

// ==========================================
// 3. DYNAMIC WILDCARD TRAILER HOOKS (Always Bottom!)
// ==========================================
router.get('/:id', getProductById);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;