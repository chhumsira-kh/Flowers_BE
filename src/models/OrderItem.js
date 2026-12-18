import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'
const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  order_id: { type: DataTypes.INTEGER, allowNull: false },
  product_id: { type: DataTypes.INTEGER, allowNull: true },
  product_name: { type: DataTypes.STRING(160), allowNull: false },
  image_url: { type: DataTypes.TEXT, allowNull: true },
  unit_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false }
})
export default OrderItem