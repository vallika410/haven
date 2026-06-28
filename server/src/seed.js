import mongoose from "mongoose"
import { connectDB } from "./config/db.js"
import { User } from "./models/User.js"
import { Product } from "./models/Product.js"
import { Order } from "./models/Order.js"
import { slugify } from "./models/Product.js"

const products = [
  {
    name: "Aurora Wireless Headphones",
    description:
      "Over-ear ANC headphones with 40-hour battery life and studio-grade drivers.",
    price: 199.99,
    category: "audio",
    stock: 40,
    featured: true,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
  },
  {
    name: "Pulse Smartwatch Series 5",
    description: "Health tracking, GPS, and a vivid AMOLED display in titanium.",
    price: 329.0,
    category: "wearables",
    stock: 25,
    featured: true,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
  },
  {
    name: "Nimbus Mechanical Keyboard",
    description: "Hot-swappable 75% mechanical keyboard with PBT keycaps.",
    price: 129.5,
    category: "accessories",
    stock: 60,
    featured: true,
    image:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80",
  },
  {
    name: "Vertex 4K Webcam",
    description: "4K UHD webcam with auto-framing and dual noise-cancelling mics.",
    price: 89.99,
    category: "accessories",
    stock: 35,
    image:
      "https://images.unsplash.com/photo-1622957461168-202e611ab574?w=600&q=80",
  },
  {
    name: "Lumina Desk Lamp",
    description: "Tunable white LED lamp with wireless charging base.",
    price: 64.0,
    category: "home",
    stock: 50,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80",
  },
  {
    name: "Terra Insulated Bottle",
    description: "Triple-wall steel bottle, keeps drinks cold 24h / hot 12h.",
    price: 34.95,
    category: "home",
    stock: 120,
    image:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80",
  },
  {
    name: "Drift Wireless Mouse",
    description: "Ergonomic 8K-DPI wireless mouse with silent clicks.",
    price: 49.99,
    category: "accessories",
    stock: 80,
    image:
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80",
  },
  {
    name: "Echo Bluetooth Speaker",
    description: "Portable 360° speaker, IP67 waterproof, 20-hour playback.",
    price: 79.0,
    category: "audio",
    stock: 45,
    featured: true,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80",
  },
]

async function seed() {
  await connectDB()
  console.log("Clearing existing data…")
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})])

  const admin = new User({ name: "Admin", email: "admin@haven.dev", role: "admin" })
  await admin.setPassword("admin1234")
  await admin.save()

  const demo = new User({ name: "Demo User", email: "demo@haven.dev" })
  await demo.setPassword("demo1234")
  await demo.save()

  await Product.insertMany(
    products.map((p) => ({ ...p, slug: `${slugify(p.name)}` }))
  )

  console.log("✓ Seeded:")
  console.log("  admin@haven.dev / admin1234 (admin)")
  console.log("  demo@haven.dev  / demo1234  (user)")
  console.log(`  ${products.length} products`)

  await mongoose.disconnect()
  process.exit(0)
}

seed().catch((err) => {
  console.error("Seed failed:", err)
  process.exit(1)
})
