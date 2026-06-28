import dotenv from "dotenv"

dotenv.config()

export const env = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/haven",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  s3Bucket: process.env.S3_BUCKET || "",
  awsRegion: process.env.AWS_REGION || "us-east-1",
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
}

export const useS3 = Boolean(
  env.s3Bucket && env.awsAccessKeyId && env.awsSecretAccessKey
)
