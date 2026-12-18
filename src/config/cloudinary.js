import { v2 as cloudinary } from 'cloudinary'

export function isCloudinaryConfigured() {
  if (process.env.CLOUDINARY_URL) return true
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  )
}

export function ensureCloudinaryConfigured() {
  if (!isCloudinaryConfigured()) {
    const err = new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET (or CLOUDINARY_URL).'
    )
    err.status = 500
    throw err
  }

  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({ secure: true })
  } else {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    })
  }

  return cloudinary
}

export default cloudinary
