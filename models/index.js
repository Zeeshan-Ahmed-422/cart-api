const sequelize = require('../config/db');
const User = require('./User');
const Product = require('./Product');
const Cart = require('./Cart');
const CartItem = require('./CartItem');

// 1-M: User -> Products (a user owns many products)
User.hasMany(Product, { foreignKey: 'userId', onDelete: 'CASCADE' });
Product.belongsTo(User, { foreignKey: 'userId' });

// 1-1: User -> Cart
User.hasOne(Cart, { foreignKey: 'userId', onDelete: 'CASCADE' });
Cart.belongsTo(User, { foreignKey: 'userId' });

// 1-M: Cart -> CartItems
Cart.hasMany(CartItem, { foreignKey: 'cartId', onDelete: 'CASCADE', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cartId' });

// M-1: CartItem -> Product
Product.hasMany(CartItem, { foreignKey: 'productId', onDelete: 'CASCADE' });
CartItem.belongsTo(Product, { foreignKey: 'productId' });

module.exports = { sequelize, User, Product, Cart, CartItem };
