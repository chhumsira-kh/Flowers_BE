import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'

export async function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
    if (!token) return res.status(401).json({ success: false, message: 'Authentication required' })
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findByPk(payload.userId)
    if (!user) return res.status(401).json({ success: false, message: 'User not found' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}

export function requireSeller(req, res, next) {
  if (!['seller', 'admin'].includes(req.user?.role)) return res.status(403).json({ success: false, message: 'Seller access only' })
  next()
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access only' })
  }
  next()
}

export function requireAdminKey(req, res, next) {
  const key = req.headers['x-admin-key']
  if (!process.env.ADMIN_API_KEY || key !== process.env.ADMIN_API_KEY) {
    return res.status(403).json({ success: false, message: 'Invalid admin API key' })
  }
  next()
}

export function requireAdminOrKey(req, res, next) {
  const key = req.headers['x-admin-key']
  if (key !== undefined) {
    return requireAdminKey(req, res, next)
  }
  return requireAuth(req, res, () => requireAdmin(req, res, next))
}