import { Router } from "express"
import { uploadFile } from "../controllers/upload.controller.js"
import { requireAuth, requireAdmin } from "../middleware/auth.js"
import { upload } from "../middleware/upload.js"

const router = Router()
router.post("/", requireAuth, requireAdmin, upload.single("file"), uploadFile)

export default router
