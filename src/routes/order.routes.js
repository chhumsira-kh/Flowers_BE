import { Router } from 'express'
import { createOrderRequest, updateOrderStatus } from '../controllers/order.controller.js'
import { requireAuth } from '../middleware/auth.js'
const router = Router()
router.use(requireAuth)
router.post('/request', createOrderRequest)
router.patch('/:id/status', updateOrderStatus)
export default router