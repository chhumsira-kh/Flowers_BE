import { Router } from 'express'
import { createConversation, listConversations, listMessages, sendCustomerMessage } from '../controllers/chat.controller.js'
import { requireAuth } from '../middleware/auth.js'
const router = Router()
router.use(requireAuth)
router.get('/conversations', listConversations)
router.post('/conversations', createConversation)
router.get('/conversations/:id/messages', listMessages)
router.post('/conversations/:id/messages', sendCustomerMessage)
export default router