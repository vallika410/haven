import mongoose from "mongoose"

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, default: "general", index: true },
    image: { type: String, default: "" },
    stock: { type: Number, default: 0, min: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
)

// Auto-generate a unique-ish slug from the name before validation.
productSchema.pre("validate", function (next) {
  if (!this.slug && this.name) {
    this.slug = `${slugify(this.name)}-${Date.now().toString(36).slice(-4)}`
  }
  next()
})

export { slugify }
export const Product = mongoose.model("Product", productSchema)
