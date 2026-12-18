import { uploadImageBuffer } from '../services/cloudinary.service.js'

export async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Image file is required (use form-data field "image" or "file")',
      })
    }

    const folder = req.body?.folder || req.query?.folder
    const result = await uploadImageBuffer(req.file.buffer, { folder })

    res.status(201).json({
      success: true,
      data: result,
    })
  } catch (error) {
    next(error)
  }
}
