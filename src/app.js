
import express from 'express'
import cors from 'cors'

import authRoutes from './routes/auth.routes.js'
import productRoutes from './routes/product.routes.js'
import categoryRoutes from './routes/category.routes.js'
import chatRoutes from './routes/chat.routes.js'
import orderRoutes from './routes/order.routes.js'
import telegramRoutes from './routes/telegram.routes.js'
import uploadRoutes from './routes/upload.routes.js'
import bannerRoutes from './routes/banner.routes.js'

// Initialize Express
const app = express()

// Allowed frontend origins
const allowedOrigins = [
  'http://localhost:5173',
  'https://flowers-fe-tau.vercel.app',
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
    : []),
]

// CORS configuration
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    return callback(new Error(`CORS blocked: ${origin}`))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// Body parser
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
  })
})

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'FloraGo API is running',
  })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/telegram', telegramRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/banner', bannerRoutes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err)

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  })
})

export default app
