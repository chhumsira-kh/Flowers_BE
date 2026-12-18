import crypto from 'node:crypto'

export function validateTelegramInitData(initData) {
  if (!initData || !process.env.TELEGRAM_BOT_TOKEN) return null
  const params = new URLSearchParams(initData)
  const hash = params.get('hash')
  if (!hash) return null

  const authDate = Number(params.get('auth_date'))
  const maxAgeSeconds = 60 * 60 * 24
  if (!authDate || Math.abs(Date.now() / 1000 - authDate) > maxAgeSeconds) return null

  const entries = [...params.entries()]
    .filter(([key]) => key !== 'hash')
    .sort(([a], [b]) => a.localeCompare(b))
  const dataCheckString = entries.map(([key, value]) => `${key}=${value}`).join('\n')
  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(process.env.TELEGRAM_BOT_TOKEN).digest()
  const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex')

  const a = Buffer.from(calculatedHash, 'hex')
  const b = Buffer.from(hash, 'hex')
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null

  try {
    return JSON.parse(params.get('user') || 'null')
  } catch {
    return null
  }
}