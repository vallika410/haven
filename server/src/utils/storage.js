import { randomUUID } from "crypto"
import path from "path"
import fs from "fs/promises"
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { env, useS3 } from "../config/env.js"

const UPLOAD_DIR = path.resolve("uploads")

let s3 = null
if (useS3) {
  s3 = new S3Client({
    region: env.awsRegion,
    credentials: {
      accessKeyId: env.awsAccessKeyId,
      secretAccessKey: env.awsSecretAccessKey,
    },
  })
}

/**
 * Stores an uploaded file. Uses AWS S3 when configured, otherwise writes to
 * local disk so the app remains fully runnable without cloud credentials.
 * Returns a public URL string.
 */
export async function storeFile(buffer, originalName, mimetype, baseUrl) {
  const ext = path.extname(originalName) || ""
  const key = `products/${randomUUID()}${ext}`

  if (useS3 && s3) {
    await s3.send(
      new PutObjectCommand({
        Bucket: env.s3Bucket,
        Key: key,
        Body: buffer,
        ContentType: mimetype,
      })
    )
    return `https://${env.s3Bucket}.s3.${env.awsRegion}.amazonaws.com/${key}`
  }

  // Local fallback
  const fileName = path.basename(key)
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, fileName), buffer)
  return `${baseUrl}/uploads/${fileName}`
}

export { UPLOAD_DIR }
