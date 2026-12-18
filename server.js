import 'dotenv/config'
import app from './src/app.js'
import { sequelize } from './src/config/database.js'

const PORT = process.env.PORT || 5000

try {
  await sequelize.authenticate()
  console.log('PostgreSQL connected successfully')
  await sequelize.sync()
  console.log('Database models synchronized')
  app.listen(PORT, () => console.log(`FloraGo API running on http://localhost:${PORT}`))
} catch (error) {
  console.error('Unable to start FloraGo API:', error)
  process.exit(1)
}