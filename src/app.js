import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.routes.js'
import productRoutes from './routes/product.routes.js'
import categoryRoutes from './routes/category.routes.js'
import chatRoutes from './routes/chat.routes.js'
import orderRoutes from './routes/order.routes.js'
import telegramRoutes from './routes/telegram.routes.js'
import uploadRoutes from './routes/upload.routes.js'

const allowedOrigins = (process.env.FRONTEND_URL || 'https://flowers-fe-tau.vercel.app')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const app = express()
app.use(
  cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    credentials: true,
  })
)
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
  })
})
app.use(express.json({ limit: '2mb' }))
app.get('/api/health', (_req, res) => res.json({ success: true, message: 'FloraGo API is running' }))
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/telegram', telegramRoutes)
app.use('/api/upload', uploadRoutes)
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' })
})
export default app