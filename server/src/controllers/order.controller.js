import { randomUUID } from "crypto"
import mongoose from "mongoose"
import { Order } from "../models/Order.js"
import { Product } from "../models/Product.js"

export async function createOrder(req, res) {
  const { items, shippingAddress } = req.body
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Order must contain at least one item" })
  }

  // Server is the source of truth: load products, validate stock, recompute total.
  const orderItems = []
  let total = 0

  for (const line of items) {
    const product = await Product.findById(line.productId)
    if (!product) {
      return res.status(400).json({ message: `Product not found: ${line.productId}` })
    }
    const qty = Number(line.qty) || 0
    if (qty < 1) {
      return res.status(400).json({ message: `Invalid quantity for ${product.name}` })
    }
    if (product.stock < qty) {
      return res.status(409).json({ message: `Insufficient stock for ${product.name}` })
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      qty,
      image: product.image,
    })
    total += product.price * qty
  }

  total = Math.round(total * 100) / 100

  // Mock payment — in production this would call Stripe/PayPal.
  const paymentRef = `mock_${randomUUID()}`

  // Decrement stock
  for (const item of orderItems) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.qty } })
  }

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    total,
    shippingAddress,
    status: "paid",
    paymentRef,
  })

  res.status(201).json({ order })
}

export async function listOrders(req, res) {
  const filter = req.user.role === "admin" ? {} : { user: req.user._id }
  const orders = await Order.find(filter).sort({ createdAt: -1 })
  res.json({ orders })
}

export async function getOrder(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Order not found" })
  }
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ message: "Order not found" })
  if (req.user.role !== "admin" && order.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not authorized to view this order" })
  }
  res.json({ order })
}
