const express = require('express');
const protect = require('../middleware/auth');
const {
  createProduct,
  getProducts,
  getMyProducts,
  getProductById
} = require('../controllers/productController');

const router = express.Router();

router.get('/', getProducts);
router.get('/mine', protect, getMyProducts);
router.get('/:id', getProductById);
router.post('/', protect, createProduct);

module.exports = router;
