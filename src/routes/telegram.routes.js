import { Router } from 'express'
import { telegramWebhook } from '../controllers/telegram.controller.js'
const router = Router()
router.post('/webhook', (req, res, next) => {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET
  const received = req.headers['x-telegram-bot-api-secret-token']
  if (!expected || received !== expected) return res.sendStatus(403)
  next()
}, telegramWebhook)
export default router