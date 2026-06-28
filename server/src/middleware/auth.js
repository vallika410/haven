import jwt from "jsonwebtoken"
import { env } from "../config/env.js"
import { User } from "../models/User.js"

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || ""
    const token = header.startsWith("Bearer ") ? header.slice(7) : null
    if (!token) return res.status(401).json({ message: "Authentication required" })

    const payload = jwt.verify(token, env.jwtSecret)
    const user = await User.findById(payload.sub)
    if (!user) return res.status(401).json({ message: "Invalid token" })

    req.user = user
    next()
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" })
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" })
  }
  next()
}

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: "7d",
  })
}
