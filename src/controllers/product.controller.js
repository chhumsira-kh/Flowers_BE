import { Category, Product } from '../models/index.js'
import { uploadImageBuffer } from '../services/cloudinary.service.js'

function buildProductPayload(body = {}, uploadedImageUrl) {
  const payload = {}
  if (body.name !== undefined) payload.name = body.name
  if (body.description !== undefined) payload.description = body.description
  if (body.price !== undefined) payload.price = body.price
  if (body.image_url !== undefined) payload.image_url = body.image_url
  if (body.is_active !== undefined) {
    payload.is_active = body.is_active === true || body.is_active === 'true'
  }
  if (body.category_id !== undefined) {
    payload.category_id =
      body.category_id === '' || body.category_id === 'null' || body.category_id === null
        ? null
        : Number(body.category_id)
  }
  if (uploadedImageUrl) {
    payload.image_url = uploadedImageUrl
  }
  return payload
}

export async function listProducts(req, res, next) {
  try {
    const where = { is_active: true }
    if (req.query.category_id) where.category_id = req.query.category_id
    if (req.query.search) where.name = { [ (await import('sequelize')).Op.iLike ]: `%${req.query.search}%` }
    const products = await Product.findAll({ where, include: [{ model: Category, as: 'category' }], order: [['createdAt', 'DESC']] })
    res.json({ success: true, data: products })
  } catch (error) { next(error) }
}
export async function getProduct(req, res, next) {
  try {
    const product = await Product.findByPk(req.params.id, { include: [{ model: Category, as: 'category' }] })
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
    res.json({ success: true, data: product })
  } catch (error) { next(error) }
}
export async function createProduct(req, res, next) {
  try {
    let uploadedImageUrl
    if (req.file) {
      const folder = `${process.env.CLOUDINARY_FOLDER || 'florago'}/products`
      const uploaded = await uploadImageBuffer(req.file.buffer, { folder })
      uploadedImageUrl = uploaded.url
    }
    const payload = buildProductPayload(req.body, uploadedImageUrl)
    const product = await Product.create(payload)
    res.status(201).json({ success: true, data: product })
  } catch (error) { next(error) }
}
export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByPk(req.params.id)
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
    let uploadedImageUrl
    if (req.file) {
      const folder = `${process.env.CLOUDINARY_FOLDER || 'florago'}/products`
      const uploaded = await uploadImageBuffer(req.file.buffer, { folder })
      uploadedImageUrl = uploaded.url
    }
    const payload = buildProductPayload(req.body, uploadedImageUrl)
    await product.update(payload)
    res.json({ success: true, data: product })
  } catch (error) { next(error) }
}
export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByPk(req.params.id)
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
    await product.destroy()
    res.json({ success: true, message: 'Product deleted' })
  } catch (error) { next(error) }
}