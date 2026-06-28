import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import rateLimit from "express-rate-limit"
import path from "path"

import { env } from "./config/env.js"
import { notFound, errorHandler } from "./middleware/error.js"
import authRoutes from "./routes/auth.routes.js"
import productRoutes from "./routes/product.routes.js"
import orderRoutes from "./routes/order.routes.js"
import uploadRoutes from "./routes/upload.routes.js"
import { UPLOAD_DIR } from "./utils/storage.js"

export function createApp() {
  const app = express()

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }))
  app.use(cors({ origin: env.clientOrigin.split(",").map((s) => s.trim()) }))
  app.use(express.json())
  app.use(morgan("dev"))

  // Serve locally-stored uploads (used when S3 is not configured)
  app.use("/uploads", express.static(UPLOAD_DIR))

  app.use(
    "/api/auth",
    rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }),
    authRoutes
  )
  app.use("/api/products", productRoutes)
  app.use("/api/orders", orderRoutes)
  app.use("/api/uploads", uploadRoutes)

  app.get("/api/health", (req, res) => res.json({ status: "ok" }))

  app.use(notFound)
  app.use(errorHandler)

  return app
}
