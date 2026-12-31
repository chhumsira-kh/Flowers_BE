import { Category } from '../models/index.js'
import { uploadImageBuffer } from '../services/cloudinary.service.js'

function buildCategoryPayload(body = {}, uploadedImageUrl) {
  const payload = {}
  if (body.name !== undefined) payload.name = body.name
  if (body.description !== undefined) payload.description = body.description
  if (body.image !== undefined) payload.image = body.image
  if (uploadedImageUrl) {
    payload.image = uploadedImageUrl
  }
  return payload
}

export async function listCategories(_req, res, next) {
  try { 
    res.json({ 
      success: true, 
      data: await Category.findAll({ order: [['name', 'ASC']] }) }) 
    } catch (e) { next(e) }
}
export async function createCategory(req, res, next) {
  try {
    let uploadedImageUrl
    if (req.file) {
      const folder = `${process.env.CLOUDINARY_FOLDER || 'florago'}/categories`
      const uploaded = await uploadImageBuffer(req.file.buffer, { folder })
      uploadedImageUrl = uploaded.url
    }
    const payload = buildCategoryPayload(req.body, uploadedImageUrl)
    res.status(201).json({ success: true, data: await Category.create(payload) })
  } catch (e) { next(e) }
}
export async function updateCategory(req, res, next) {
  try {
    const item = await Category.findByPk(req.params.id)
    if (!item) return res.status(404).json({ success: false, message: 'Category not found' })
    let uploadedImageUrl
    if (req.file) {
      const folder = `${process.env.CLOUDINARY_FOLDER || 'florago'}/categories`
      const uploaded = await uploadImageBuffer(req.file.buffer, { folder })
      uploadedImageUrl = uploaded.url
    }
    const payload = buildCategoryPayload(req.body, uploadedImageUrl)
    await item.update(payload)
    res.json({ success: true, data: item })
  } catch (e) { next(e) }
}
export async function deleteCategory(req, res, next) {
  try {
    const item = await Category.findByPk(req.params.id)
    if (!item) return res.status(404).json({ success: false, message: 'Category not found' })
    await item.destroy(); res.json({ success: true, message: 'Category deleted' })
  } catch (e) { next(e) }
}