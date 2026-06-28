import { Link } from 'react-router-dom'
import type { Product } from '../api/types'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/format'

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  const outOfStock = product.stock <= 0

  return (
    <div className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <Link to={`/product/${product.slug}`} className="relative block">
        <div className="aspect-square overflow-hidden bg-slate-100">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).src =
                'data:image/svg+xml;utf8,' +
                encodeURIComponent(
                  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#e2e8f0"/><text x="50%" y="50%" font-family="sans-serif" font-size="20" fill="#94a3b8" text-anchor="middle" dominant-baseline="middle">No image</text></svg>',
                )
            }}
          />
        </div>
        {product.featured && (
          <span className="badge absolute left-3 top-3 bg-brand-600 text-white">Featured</span>
        )}
        {outOfStock && (
          <span className="badge absolute right-3 top-3 bg-slate-900/80 text-white">
            Sold out
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-brand-600">
          {product.category}
        </p>
        <Link
          to={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 font-semibold text-slate-900 hover:text-brand-700"
        >
          {product.name}
        </Link>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-bold text-slate-900">{formatPrice(product.price)}</span>
          <button
            className="btn-primary px-3 py-1.5 text-xs"
            disabled={outOfStock}
            onClick={() => add(product, 1)}
          >
            {outOfStock ? 'Unavailable' : 'Add to cart'}
          </button>
        </div>
      </div>
    </div>
  )
}
