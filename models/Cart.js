const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Cart = sequelize.define(
  'Cart',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }
  },
  { tableName: 'carts' }
);

module.exports = Cart;
