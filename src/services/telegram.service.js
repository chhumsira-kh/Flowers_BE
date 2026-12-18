const apiBase = () => `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`

async function telegramRequest(method, body) {
  if (!process.env.TELEGRAM_BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN is not configured')
  const response = await fetch(`${apiBase()}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  const result = await response.json()
  if (!response.ok || !result.ok) throw new Error(result.description || `Telegram ${method} failed`)
  return result.result
}

export async function sendSellerText(text, replyMarkup) {
  return telegramRequest('sendMessage', {
    chat_id: process.env.TELEGRAM_SELLER_CHAT_ID,
    text,
    reply_markup: replyMarkup,
    disable_web_page_preview: true
  })
}

export async function sendSellerPhoto(photo, caption) {
  return telegramRequest('sendPhoto', {
    chat_id: process.env.TELEGRAM_SELLER_CHAT_ID,
    photo,
    caption: caption.slice(0, 1000)
  })
}

export async function setTelegramWebhook(url) {
  return telegramRequest('setWebhook', {
    url,
    secret_token: process.env.TELEGRAM_WEBHOOK_SECRET,
    allowed_updates: ['message']
  })
}