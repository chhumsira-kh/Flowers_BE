import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Op } from 'sequelize'
import { User } from '../models/index.js'
import { validateTelegramInitData } from '../services/telegramAuth.service.js'

const VALID_ROLES = ['customer', 'seller', 'admin']

function signToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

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
    const token = signToken(user)
    res.json({ success: true, token, user })
  } catch (error) { next(error) }
}

export async function userCreate(req, res, next) {
  try {
    const email = req.body.email?.trim().toLowerCase()
    const password = req.body.password
    const role = req.body.role || 'admin'

    if (!email || !password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Valid email and password (min 6 characters) are required'
      })
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Role must be one of: ${VALID_ROLES.join(', ')}`
      })
    }

    const existing = await User.findOne({ where: { email } })
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already exists' })
    }

    const password_hash = await bcrypt.hash(password, 10)
    const user = await User.create({
      email,
      password_hash,
      username: req.body.username?.trim() || null,
      first_name: req.body.first_name?.trim() || 'Admin',
      last_name: req.body.last_name?.trim() || null,
      telegram_id: req.body.telegram_id ? String(req.body.telegram_id) : null,
      role
    })

    const token = signToken(user)
    res.status(201).json({ success: true, token, user })
  } catch (error) { next(error) }
}

export async function loginUser(req, res, next) {
  try {
    const email = req.body.email?.trim().toLowerCase()
    const username = req.body.username?.trim()
    const password = req.body.password

    if ((!email && !username) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email or username and password are required'
      })
    }

    const where = email ? { email } : { username, password_hash: { [Op.ne]: null } }
    const user = await User.findOne({ where })

    if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }

    const token = signToken(user)
    res.json({ success: true, token, user })
  } catch (error) { next(error) }
}

export async function me(req, res) {
  res.json({ success: true, user: req.user })
}