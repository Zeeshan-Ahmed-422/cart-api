const express = require('express');
const protect = require('../middleware/auth');
const {
  addToCart,
  getCart,
  getCartProduct,
  updateCartProduct,
  removeCartProduct
} = require('../controllers/cartController');

const router = express.Router();

router.use(protect);

router.post('/', addToCart);
router.get('/', getCart);
router.get('/:productId', getCartProduct);
router.put('/:productId', updateCartProduct);
router.delete('/:productId', removeCartProduct);

module.exports = router;
