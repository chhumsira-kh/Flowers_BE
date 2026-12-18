import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'
import { validateTelegramInitData } from '../services/telegramAuth.service.js'

export async function telegramLogin(req, res, next) {
  try {
    const telegramUser = validateTelegramInitData(req.body.initData)
    if (!telegramUser?.id) return res.status(401).json({ success: false, message: 'Invalid or expired Telegram initData' })

    const [user] = await User.findOrCreate({
      where: { telegram_id: String(telegramUser.id) },
      defaults: {
        username: telegramUser.username || null,
        first_name: telegramUser.first_name || 'Telegram user',
        last_name: telegramUser.last_name || null,
        photo_url: telegramUser.photo_url || null
      }
    })
    await user.update({
      username: telegramUser.username || user.username,
      first_name: telegramUser.first_name || user.first_name,
      last_name: telegramUser.last_name || user.last_name,
      photo_url: telegramUser.photo_url || user.photo_url
    })
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' })
    res.json({ success: true, token, user })
  } catch (error) { next(error) }
}

export async function me(req, res) {
  res.json({ success: true, user: req.user })
}