import { Router } from 'express'
import { uploadImage } from '../controllers/upload.controller.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'

const router = Router()

router.post('/', requireAuth, requireAdmin, uploadSingleImage, uploadImage)
router.post('/image', requireAuth, requireAdmin, uploadSingleImage, uploadImage)

export default router
