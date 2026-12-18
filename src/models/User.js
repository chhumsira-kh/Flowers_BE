import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  telegram_id: { type: DataTypes.BIGINT, allowNull: true, unique: true },
  username: { type: DataTypes.STRING(100), allowNull: true },
  email: { type: DataTypes.STRING(160), allowNull: true, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: true },
  first_name: { type: DataTypes.STRING(120), allowNull: false },
  last_name: { type: DataTypes.STRING(120), allowNull: true },
  photo_url: { type: DataTypes.TEXT, allowNull: true },
  role: { type: DataTypes.ENUM('customer', 'seller', 'admin'), defaultValue: 'customer' }
})

User.prototype.toJSON = function () {
  const values = { ...this.get() }
  delete values.password_hash
  return values
}

export default User