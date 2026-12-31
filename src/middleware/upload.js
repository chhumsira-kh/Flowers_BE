import multer from 'multer'

const MAX_FILE_SIZE = Number(process.env.MAX_UPLOAD_SIZE_MB || 4) * 1024 * 1024 // 4 MB default (safe for Vercel 4.5 MB limit)
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error('Only JPEG, PNG, WebP, GIF, and AVIF images are allowed')
      err.status = 400
      return cb(err)
    }
    cb(null, true)
  },
})

const multiFieldUpload = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'file', maxCount: 1 },
  { name: 'banner_image', maxCount: 1 },
])

export function uploadSingleImage(req, res, next) {
  multiFieldUpload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        err.status = 400
      }
      return next(err)
    }
    if (!req.file && req.files) {
      req.file = req.files.image?.[0] || req.files.file?.[0] || req.files.banner_image?.[0] || null
    }
    next()
  })
}
