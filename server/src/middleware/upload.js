import multer from "multer"

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"]

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true)
    cb(new Error("Only image files (jpeg, png, webp, gif) are allowed"))
  },
})
