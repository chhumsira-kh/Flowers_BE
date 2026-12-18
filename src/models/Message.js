import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'
const Message = sequelize.define('Message', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  conversation_id: { type: DataTypes.UUID, allowNull: false },
  sender_role: { type: DataTypes.ENUM('customer', 'seller', 'system'), allowNull: false },
  sender_user_id: { type: DataTypes.INTEGER, allowNull: true },
  content: { type: DataTypes.TEXT, allowNull: false },
  message_type: { type: DataTypes.STRING(30), defaultValue: 'text' },
  telegram_message_id: { type: DataTypes.BIGINT, allowNull: true, unique: true }
})
export default Message