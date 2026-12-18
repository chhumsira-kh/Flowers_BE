import { Router } from 'express'
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from '../controllers/product.controller.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'
const router = Router()
router.get('/', listProducts)
router.get('/:id', getProduct)
router.post('/', requireAuth, requireAdmin, uploadSingleImage, createProduct)
router.put('/:id', requireAuth, requireAdmin, uploadSingleImage, updateProduct)
router.delete('/:id', requireAuth, requireAdmin, deleteProduct)
export default router