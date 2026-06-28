import { Router } from "express"
import {
  createOrder,
  listOrders,
  getOrder,
} from "../controllers/order.controller.js"
import { requireAuth } from "../middleware/auth.js"

const router = Router()
router.post("/", requireAuth, createOrder)
router.get("/", requireAuth, listOrders)
router.get("/:id", requireAuth, getOrder)

export default router
