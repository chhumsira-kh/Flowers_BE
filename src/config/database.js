import pg from 'pg'
import { Sequelize } from 'sequelize'

const baseOptions = {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  define: { underscored: true, timestamps: true },
  pool: {
    max: 3,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
}

const sslOptions = {
  ssl: {
    require: true,
    rejectUnauthorized: false,
  },
}

const useSslFromDiscreteVars =
  process.env.DB_SSL === 'true' ||
  String(process.env.DB_HOST || '').includes('.neon.tech')

export const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      ...baseOptions,
      dialectOptions: sslOptions,
    })
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        ...baseOptions,
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 5432),
        ...(useSslFromDiscreteVars ? { dialectOptions: sslOptions } : {}),
      }
    )

let connectionPromise = null

export function ensureDbConnection() {
  if (!connectionPromise) {
    connectionPromise = sequelize.authenticate().catch((err) => {
      connectionPromise = null
      throw err
    })
  }
  return connectionPromise
}