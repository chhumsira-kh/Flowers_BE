import { Op } from 'sequelize'
import { Conversation, Message, Order } from '../models/index.js'
import { sendSellerText } from '../services/telegram.service.js'

export async function listConversations(req, res, next) {
  try {
    const rows = await Conversation.findAll({
      where: { customer_id: req.user.id },
      include: [{ model: Order, as: 'order' }],
      order: [['updatedAt', 'DESC']]
    })
    res.json({ success: true, data: rows })
  } catch (e) { next(e) }
}

export async function createConversation(req, res, next) {
  try {
    let conversation
    if (req.body.order_id) {
      const order = await Order.findOne({ where: { id: req.body.order_id, customer_id: req.user.id } })
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
      conversation = await Conversation.findOne({ where: { order_id: order.id, customer_id: req.user.id } })
      if (!conversation) conversation = await Conversation.create({ customer_id: req.user.id, order_id: order.id })
    } else {
      conversation = await Conversation.create({ customer_id: req.user.id })
    }
    res.status(201).json({ success: true, data: conversation })
  } catch (e) { next(e) }
}

export async function listMessages(req, res, next) {
  try {
    const conversation = await Conversation.findOne({ where: { id: req.params.id, customer_id: req.user.id } })
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' })
    const where = { conversation_id: conversation.id }
    if (req.query.after_id) where.id = { [Op.gt]: req.query.after_id }
    const messages = await Message.findAll({ where, order: [['id', 'ASC']], limit: 100 })
    res.json({ success: true, data: messages })
  } catch (e) { next(e) }
}

export async function sendCustomerMessage(req, res, next) {
  try {
    const conversation = await Conversation.findOne({ where: { id: req.params.id, customer_id: req.user.id } })
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' })
    const content = String(req.body.content || '').trim()
    if (!content || content.length > 3000) return res.status(400).json({ success: false, message: 'Message must be between 1 and 3000 characters' })

    const saved = await Message.create({
      conversation_id: conversation.id,
      sender_role: 'customer',
      sender_user_id: req.user.id,
      content
    })

    // A customer can accept a seller's latest proposed price from the Mini App chat.
    if (conversation.order_id && content.toUpperCase() === 'ACCEPT') {
      const order = await Order.findByPk(conversation.order_id)
      if (order?.proposed_total) {
        await order.update({ status: 'CONFIRMED' })
        await conversation.update({ status: 'CONFIRMED', last_message_at: new Date() })
        await Message.create({
          conversation_id: conversation.id, sender_role: 'system',
          content: `You accepted the seller's offer. Your order is confirmed at $${Number(order.proposed_total).toFixed(2)}.`,
          message_type: 'system'
        })
        await sendSellerText(`✅ Customer accepted your offer for order ${order.order_number}. Confirmed total: $${Number(order.proposed_total).toFixed(2)}.`)
        return res.status(201).json({ success: true, data: saved, order_status: 'CONFIRMED' })
      }
    }

    if (conversation.order_id && content.toUpperCase() === 'CANCEL') {
      const order = await Order.findByPk(conversation.order_id)
      if (order) {
        await order.update({ status: 'CANCELLED' })
        await conversation.update({ status: 'CANCELLED', last_message_at: new Date() })
        await Message.create({ conversation_id: conversation.id, sender_role: 'system', content: 'You cancelled this order.', message_type: 'system' })
        await sendSellerText(`Customer cancelled order ${order.order_number}.`)
        return res.status(201).json({ success: true, data: saved, order_status: 'CANCELLED' })
      }
    }

    await conversation.update({ status: conversation.status === 'PENDING' ? 'NEGOTIATING' : conversation.status, last_message_at: new Date() })

    const telegramMessage = await sendSellerText(
      `🌷 FloraGo customer message\nConversation: ${conversation.id}\nCustomer: ${req.user.first_name} (@${req.user.username || 'no_username'})\n\n${content}\n\n↩️ Reply directly to this message to answer the customer.`
    )
    await saved.update({ telegram_message_id: telegramMessage.message_id })
    res.status(201).json({ success: true, data: saved })
  } catch (e) { next(e) }
}