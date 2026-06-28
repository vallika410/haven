import { createApp } from "./app.js"
import { connectDB } from "./config/db.js"
import { env, useS3 } from "./config/env.js"

async function start() {
  await connectDB()
  const app = createApp()
  app.listen(env.port, () => {
    console.log(`✓ Haven API running on http://localhost:${env.port}`)
    console.log(`  Storage: ${useS3 ? "AWS S3" : "local disk (uploads/)"}`)
  })
}

start().catch((err) => {
  console.error("Failed to start server:", err)
  process.exit(1)
})
