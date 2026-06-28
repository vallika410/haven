import { storeFile } from "../utils/storage.js"

export async function uploadFile(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "No file provided (form field 'file')" })
  }
  const baseUrl = `${req.protocol}://${req.get("host")}`
  const url = await storeFile(
    req.file.buffer,
    req.file.originalname,
    req.file.mimetype,
    baseUrl
  )
  res.status(201).json({ url })
}
