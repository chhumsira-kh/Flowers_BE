import { ensureCloudinaryConfigured } from '../config/cloudinary.js'

const getBaseFolder = () => process.env.CLOUDINARY_FOLDER || 'florago'

export function sanitizeFolder(folder) {
  if (!folder) return getBaseFolder()
  const cleaned = String(folder)
    .trim()
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/\/+/g, '/')
    .replace(/^\/|\/$/g, '')
  return cleaned || getBaseFolder()
}

export async function uploadImageBuffer(buffer, options = {}) {
  const cloudinary = ensureCloudinaryConfigured()
  if (!buffer) {
    const err = new Error('Image file buffer is required')
    err.status = 400
    throw err
  }

  const folder = sanitizeFolder(options.folder)

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        ...options.cloudinaryOptions,
      },
      (error, result) => {
        if (error) {
          const uploadError = new Error(error.message || 'Cloudinary upload failed')
          uploadError.status = error.http_code || 502
          return reject(uploadError)
        }
        resolve({
          url: result.secure_url,
          public_id: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        })
      }
    )
    stream.end(buffer)
  })
}

export async function deleteCloudinaryImage(publicId) {
  if (!publicId) return null
  const cloudinary = ensureCloudinaryConfigured()
  return cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
}
