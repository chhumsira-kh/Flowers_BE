import User from './User.js'
import Category from './Category.js'
import Product from './Product.js'
import Conversation from './Conversation.js'
import Message from './Message.js'
import Order from './Order.js'
import OrderItem from './OrderItem.js'

User.hasMany(Conversation, { foreignKey: { name: 'customer_id', allowNull: false }, as: 'conversations' })
Conversation.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' })
Conversation.hasMany(Message, { foreignKey: 'conversation_id', as: 'messages', onDelete: 'CASCADE' })
Message.belongsTo(Conversation, { foreignKey: 'conversation_id', as: 'conversation' })
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' })
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' })
User.hasMany(Order, { foreignKey: 'customer_id', as: 'orders' })
Order.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' })
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items', onDelete: 'CASCADE' })
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' })
Order.hasOne(Conversation, { foreignKey: 'order_id', as: 'conversation' })
Conversation.belongsTo(Order, { foreignKey: 'order_id', as: 'order' })

export { User, Category, Product, Conversation, Message, Order, OrderItem }