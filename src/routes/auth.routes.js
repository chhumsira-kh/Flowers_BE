import { Router } from 'express'
import { me, telegramLogin, userCreate, loginUser } from '../controllers/auth.controller.js'
import { requireAdminOrKey, requireAuth } from '../middleware/auth.js'
const router = Router()
router.post('/telegram', telegramLogin)
router.get('/me', requireAuth, me)
router.post('/create', requireAdminOrKey, userCreate)
router.post('/login', loginUser)
export default router