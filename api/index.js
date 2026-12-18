import 'dotenv/config'
import app from '../src/app.js'
import { ensureDbConnection } from '../src/config/database.js'

export default async function handler(req, res) {
  try {
    const urlPath = (req.url || '').split('?')[0]
    if (urlPath !== '/' && urlPath !== '/api/health') {
      await ensureDbConnection()
    }
    return app(req, res)
  } catch (error) {
    console.error('Vercel handler initialization error:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Database connection failed',
    })
  }
}
