import { Router } from 'express'
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from '../controllers/product.controller.js'
import { requireAdminKey } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'
const router = Router()
router.get('/', listProducts)
router.get('/:id', getProduct)
router.post('/', requireAdminKey, uploadSingleImage, createProduct)
router.put('/:id', requireAdminKey, uploadSingleImage, updateProduct)
router.delete('/:id', requireAdminKey, deleteProduct)
export default router