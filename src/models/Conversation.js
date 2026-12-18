import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'
const Conversation = sequelize.define('Conversation', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  status: { type: DataTypes.ENUM('PENDING', 'NEGOTIATING', 'CONFIRMED', 'CANCELLED'), defaultValue: 'PENDING' },
  order_id: { type: DataTypes.INTEGER, allowNull: true },
  last_message_at: { type: DataTypes.DATE, allowNull: true }
})
export default Conversation