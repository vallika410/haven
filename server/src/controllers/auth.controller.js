import { User } from "../models/User.js"
import { signToken } from "../middleware/auth.js"

export async function register(req, res) {
  const { name, email, password } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ message: "name, email and password are required" })
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" })
  }

  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) return res.status(409).json({ message: "Email already registered" })

  const user = new User({ name, email })
  await user.setPassword(password)
  await user.save()

  res.status(201).json({ token: signToken(user), user })
}

export async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" })
  }

  const user = await User.findOne({ email: email.toLowerCase() })
  if (!user || !(await user.verifyPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" })
  }

  res.json({ token: signToken(user), user })
}

export async function me(req, res) {
  res.json({ user: req.user })
}
