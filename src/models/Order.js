import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'
const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  order_number: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  status: { type: DataTypes.ENUM('PENDING', 'NEGOTIATING', 'CONFIRMED', 'CANCELLED'), defaultValue: 'PENDING' },
  subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  proposed_total: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  currency: { type: DataTypes.STRING(5), defaultValue: 'USD' },
  customer_note: { type: DataTypes.TEXT, allowNull: true }
})
export default Order