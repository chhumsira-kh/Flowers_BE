import 'dotenv/config'
import { sequelize } from './database.js'
import '../models/index.js'
await sequelize.authenticate()
await sequelize.sync({ alter: true })
console.log('Database synchronized')
await sequelize.close()