import { Product } from "../models/Product.js"

export async function listProducts(req, res) {
  const { search, category, featured } = req.query
  const filter = {}
  if (search) filter.name = { $regex: search, $options: "i" }
  if (category) filter.category = category
  if (featured === "true") filter.featured = true

  const products = await Product.find(filter).sort({ createdAt: -1 })
  res.json({ products })
}

export async function getProduct(req, res) {
  const product = await Product.findOne({ slug: req.params.slug })
  if (!product) return res.status(404).json({ message: "Product not found" })
  res.json({ product })
}

export async function createProduct(req, res) {
  const { name, description, price, category, image, stock, featured } = req.body
  if (!name || price == null) {
    return res.status(400).json({ message: "name and price are required" })
  }
  const product = await Product.create({
    name,
    description,
    price,
    category,
    image,
    stock,
    featured,
  })
  res.status(201).json({ product })
}

export async function updateProduct(req, res) {
  const fields = ["name", "description", "price", "category", "image", "stock", "featured"]
  const updates = {}
  for (const f of fields) if (f in req.body) updates[f] = req.body[f]

  const product = await Product.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  })
  if (!product) return res.status(404).json({ message: "Product not found" })
  res.json({ product })
}

export async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) return res.status(404).json({ message: "Product not found" })
  res.json({ message: "Product deleted" })
}
