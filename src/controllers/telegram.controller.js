import { Conversation, Message, Order } from '../models/index.js'

export async function telegramWebhook(req, res, next) {
  try {
    const message = req.body.message
    if (!message?.text) return res.sendStatus(200)

    const sellerChatId = String(process.env.TELEGRAM_SELLER_CHAT_ID || '')
    const sellerUserId = String(process.env.TELEGRAM_SELLER_USER_ID || '')
    if (String(message.chat?.id) !== sellerChatId || String(message.from?.id) !== sellerUserId) {
      return res.sendStatus(200)
    }

    if (message.text.startsWith('/start')) {
      return res.status(200).json({ ok: true, message: 'FloraGo seller bot is connected.' })
    }

    const repliedMessageId = message.reply_to_message?.message_id
    if (!repliedMessageId) {
      await telegramSend(sellerChatId, 'Please use Telegram Reply on a FloraGo customer/order message so I know which customer should receive your response.')
      return res.sendStatus(200)
    }

    const original = await Message.findOne({ where: { telegram_message_id: String(repliedMessageId) } })
    if (!original) return res.sendStatus(200)

    const conversation = await Conversation.findByPk(original.conversation_id)
    if (!conversation) return res.sendStatus(200)

    const content = message.text.trim()
    if (!content) return res.sendStatus(200)

    // Seller can negotiate or manage the linked order by replying to its Telegram message.
    if (conversation.order_id && content.toLowerCase().startsWith('/discount ')) {
      const amount = Number(content.split(/\s+/)[1])
      const order = await Order.findByPk(conversation.order_id)
      if (order && Number.isFinite(amount) && amount > 0 && amount <= Number(order.subtotal)) {
        await order.update({ proposed_total: amount.toFixed(2), status: 'NEGOTIATING' })
        await Message.create({
          conversation_id: conversation.id, sender_role: 'seller',
          content: `I can offer you a discounted total of $${amount.toFixed(2)}. Reply ACCEPT to confirm, or message me to discuss.`,
          message_type: 'text'
        })
        await telegramSend(sellerChatId, `Discount offer of $${amount.toFixed(2)} saved and shown to the customer.`)
        await conversation.update({ status: 'NEGOTIATING', last_message_at: new Date() })
        return res.sendStatus(200)
      }
      await telegramSend(sellerChatId, 'Usage: reply /discount 175 (amount must be positive and no more than the original order total).')
      return res.sendStatus(200)
    }

    if (conversation.order_id && ['/confirm', '/cancel'].includes(content.toLowerCase())) {
      const order = await Order.findByPk(conversation.order_id)
      if (order) {
        const status = content.toLowerCase() === '/confirm' ? 'CONFIRMED' : 'CANCELLED'
        await order.update({ status })
        await Message.create({
          conversation_id: conversation.id, sender_role: 'seller',
          content: status === 'CONFIRMED' ? 'Your order has been confirmed by the seller.' : 'The seller has cancelled this order.',
          message_type: 'system'
        })
        await conversation.update({ status, last_message_at: new Date() })
        await telegramSend(sellerChatId, `Order ${order.order_number}: ${status}. Customer will see this update in FloraGo.`)
        return res.sendStatus(200)
      }
    }

    await Message.create({
      conversation_id: conversation.id,
      sender_role: 'seller',
      content,
      message_type: 'text'
    })
    await conversation.update({
      status: conversation.status === 'PENDING' ? 'NEGOTIATING' : conversation.status,
      last_message_at: new Date()
    })

    await telegramSend(sellerChatId, '✅ Reply delivered to the customer in FloraGo.')
    res.sendStatus(200)
  } catch (error) { next(error) }
}

async function telegramSend(chatId, text) {
  const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text })
  })
  const result = await response.json()
  if (!response.ok || !result.ok) throw new Error(result.description || 'Telegram sendMessage failed')
}
