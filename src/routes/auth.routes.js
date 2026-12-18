import { Router } from 'express'
import { me, telegramLogin } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.js'
const router = Router()
router.post('/telegram', telegramLogin)
router.get('/me', requireAuth, me)
export default router