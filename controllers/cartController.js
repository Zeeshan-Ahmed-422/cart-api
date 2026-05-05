const { Cart, CartItem, Product } = require('../models');

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ where: { userId } });
  if (!cart) cart = await Cart.create({ userId });
  return cart;
};

const loadCartFull = (cartId) =>
  Cart.findByPk(cartId, {
    include: [{ model: CartItem, as: 'items', include: [Product] }]
  });

const formatCart = (cart) => {
  const items = (cart.items || []).map((it) => ({
    id: it.id,
    quantity: it.quantity,
    product: it.Product,
    subtotal: it.Product ? Number(it.Product.price) * it.quantity : 0
  }));
  const totalBill = items.reduce((sum, it) => sum + it.subtotal, 0);
  return {
    id: cart.id,
    userId: cart.userId,
    items,
    totalBill
  };
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });

    const product = await Product.findByPk(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const cart = await getOrCreateCart(req.user.id);

    let item = await CartItem.findOne({ where: { cartId: cart.id, productId } });
    if (item) {
      item.quantity += qty;
      await item.save();
    } else {
      await CartItem.create({ cartId: cart.id, productId, quantity: qty });
    }

    const full = await loadCartFull(cart.id);
    res.status(201).json(formatCart(full));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      where: { userId: req.user.id },
      include: [{ model: CartItem, as: 'items', include: [Product] }]
    });
    if (!cart) return res.json({ userId: req.user.id, items: [], totalBill: 0 });
    res.json(formatCart(cart));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCartProduct = async (req, res) => {
  try {
    const cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart) return res.status(404).json({ message: 'Cart is empty' });

    const item = await CartItem.findOne({
      where: { cartId: cart.id, productId: req.params.productId },
      include: [Product]
    });
    if (!item) return res.status(404).json({ message: 'Product not in cart' });

    res.json({
      product: item.Product,
      quantity: item.quantity,
      subtotal: Number(item.Product.price) * item.quantity
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCartProduct = async (req, res) => {
  try {
    const qty = parseInt(req.body.quantity, 10);
    if (!qty || qty < 1) {
      return res.status(400).json({ message: 'quantity must be >= 1' });
    }

    const cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = await CartItem.findOne({
      where: { cartId: cart.id, productId: req.params.productId }
    });
    if (!item) return res.status(404).json({ message: 'Product not in cart' });

    item.quantity = qty;
    await item.save();

    const full = await loadCartFull(cart.id);
    res.json(formatCart(full));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.removeCartProduct = async (req, res) => {
  try {
    const cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const deleted = await CartItem.destroy({
      where: { cartId: cart.id, productId: req.params.productId }
    });
    if (!deleted) return res.status(404).json({ message: 'Product not in cart' });

    const full = await loadCartFull(cart.id);
    res.json(formatCart(full));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
