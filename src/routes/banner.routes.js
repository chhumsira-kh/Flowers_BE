import { Router } from 'express'
import { listBanner, createBanner  } from '../controllers/banner.controller.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'

const router = Router()
router.use(requireAuth)
router.get('/', listBanner)
router.post('/create',requireAuth, requireAdmin, uploadSingleImage, createBanner)
export default router