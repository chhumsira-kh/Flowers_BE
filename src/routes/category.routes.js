import { Router } from 'express'
import { createCategory, deleteCategory, listCategories, updateCategory } from '../controllers/category.controller.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'
const router = Router()
router.get('/', listCategories)
router.post('/', requireAuth, requireAdmin, uploadSingleImage, createCategory)
router.put('/:id', requireAuth, requireAdmin, uploadSingleImage, updateCategory)
router.delete('/:id', requireAuth, requireAdmin, deleteCategory)
export default router