import { sequelize } from '../config/database.js'
import { Conversation, Message, Order, OrderItem, Product } from '../models/index.js'
import { sendSellerPhoto, sendSellerText } from '../services/telegram.service.js'

export async function createOrderRequest(req, res, next) {
  const transaction = await sequelize.transaction()
  try {
    const requestedItems = Array.isArray(req.body.items) ? req.body.items : []
    if (!requestedItems.length) {
      await transaction.rollback()
      return res.status(400).json({ success: false, message: 'Your cart is empty' })
    }

    const ids = [...new Set(requestedItems.map(item => Number(item.product_id)))]
    const products = await Product.findAll({ where: { id: ids, is_active: true }, transaction })
    if (products.length !== ids.length) {
      await transaction.rollback()
      return res.status(400).json({ success: false, message: 'One or more products are unavailable' })
    }

    const productMap = new Map(products.map(p => [p.id, p]))
    const normalized = requestedItems.map(item => {
      const product = productMap.get(Number(item.product_id))
      const quantity = Math.max(1, Math.min(99, Number(item.quantity) || 1))
      return { product, quantity, lineTotal: Number(product.price) * quantity }
    })
    const subtotal = normalized.reduce((sum, item) => sum + item.lineTotal, 0)
    const order = await Order.create({
      order_number: `FG-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`,
      customer_id: req.user.id,
      subtotal: subtotal.toFixed(2),
      customer_note: req.body.note || null
    }, { transaction })

    await OrderItem.bulkCreate(normalized.map(({ product, quantity }) => ({
      order_id: order.id, product_id: product.id, product_name: product.name,
      image_url: product.image_url, unit_price: product.price, quantity
    })), { transaction })

    const conversation = await Conversation.create({ customer_id: req.user.id, order_id: order.id, status: 'PENDING' }, { transaction })
    await transaction.commit()

    const summary = `🌷 NEW FLORAGO ORDER ${order.order_number}\nConversation: ${conversation.id}\nCustomer: ${req.user.first_name} (@${req.user.username || 'no_username'})\n\n${normalized.map(({ product, quantity, lineTotal }) => `• ${product.name} × ${quantity} — $${lineTotal.toFixed(2)}`).join('\n')}\n\nTotal: $${subtotal.toFixed(2)}\nStatus: PENDING\n\n↩️ Reply to this order message to chat with the customer.`
    const sent = await sendSellerText(summary)
    await Message.create({
      conversation_id: conversation.id, sender_role: 'system',
      content: `Order request ${order.order_number} sent to seller.`,
      telegram_message_id: sent.message_id
    })

    for (const { product, quantity, lineTotal } of normalized) {
      if (product.image_url) {
        const photoCaption = `${product.name} × ${quantity} — $${lineTotal.toFixed(2)}\nOrder: ${order.order_number}\nConversation: ${conversation.id}\nReply to this photo to message the customer.`
        try {
          const photo = await sendSellerPhoto(product.image_url, photoCaption)
          await Message.create({
            conversation_id: conversation.id, sender_role: 'system',
            content: `Photo sent: ${product.name}`,
            message_type: 'photo', telegram_message_id: photo.message_id
          })
        } catch (photoError) {
          console.error('Could not forward product photo:', photoError.message)
        }
      }
    }

    res.status(201).json({ success: true, data: { order, conversation } })
  } catch (error) {
    if (!transaction.finished) await transaction.rollback()
    next(error)
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    // Customers may cancel their own order, but only the seller can confirm it.
    if (req.body.status !== 'CANCELLED') return res.status(403).json({ success: false, message: 'Only the seller can confirm or change order status' })
    const order = await Order.findOne({ where: { id: req.params.id, customer_id: req.user.id } })
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
    await order.update({ status: req.body.status, proposed_total: req.body.proposed_total ?? order.proposed_total })
    res.json({ success: true, data: order })
  } catch (e) { next(e) }
}