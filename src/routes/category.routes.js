import { Router } from 'express'
import { createCategory, deleteCategory, listCategories, updateCategory } from '../controllers/category.controller.js'
import { requireAdminKey } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'
const router = Router()
router.get('/', listCategories)
router.post('/', requireAdminKey, uploadSingleImage, createCategory)
router.put('/:id', requireAdminKey, uploadSingleImage, updateCategory)
router.delete('/:id', requireAdminKey, deleteCategory)
export default router