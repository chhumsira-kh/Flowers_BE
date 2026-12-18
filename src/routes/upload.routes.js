import { Router } from 'express'
import { uploadImage } from '../controllers/upload.controller.js'
import { requireAdminKey } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'

const router = Router()

router.post('/', requireAdminKey, uploadSingleImage, uploadImage)
router.post('/image', requireAdminKey, uploadSingleImage, uploadImage)

export default router
