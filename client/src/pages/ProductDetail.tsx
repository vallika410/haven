import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import client, { getErrorMessage } from '../api/client'
import type { Product, ProductResponse } from '../api/types'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/format'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { add } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const load = () => {
    if (!slug) return
    setLoading(true)
    setError('')
    client
      .get<ProductResponse>(`/products/${slug}`)
      .then(({ data }) => setProduct(data.product))
      .catch((err) => setError(getErrorMessage(err, 'Product not found')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [slug])

  if (loading) return <Spinner label="Loading product..." />
  if (error) return <ErrorMessage message={error} onRetry={load} />
  if (!product) return <ErrorMessage message="Product not found" />

  const outOfStock = product.stock <= 0
  const maxQty = Math.max(1, product.stock)

  const onAdd = () => {
    add(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const buyNow = () => {
    add(product, qty)
    navigate('/cart')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-700">
          Home
        </Link>{' '}
        /{' '}
        <Link to="/catalog" className="hover:text-brand-700">
          Catalog
        </Link>{' '}
        / <span className="text-slate-700">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-square w-full object-cover"
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).src =
                'data:image/svg+xml;utf8,' +
                encodeURIComponent(
                  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="100%" height="100%" fill="#e2e8f0"/><text x="50%" y="50%" font-family="sans-serif" font-size="28" fill="#94a3b8" text-anchor="middle" dominant-baseline="middle">No image</text></svg>',
                )
            }}
          />
        </div>

        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-brand-600">
            {product.category}
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">{product.name}</h1>
          <p className="mt-4 text-3xl font-extrabold text-slate-900">
            {formatPrice(product.price)}
          </p>

          <div className="mt-3">
            {outOfStock ? (
              <span className="badge bg-red-100 text-red-700">Out of stock</span>
            ) : product.stock <= 5 ? (
              <span className="badge bg-amber-100 text-amber-700">
                Only {product.stock} left in stock
              </span>
            ) : (
              <span className="badge bg-emerald-100 text-emerald-700">
                In stock · {product.stock} available
              </span>
            )}
          </div>

          <p className="mt-6 whitespace-pre-line leading-relaxed text-slate-600">
            {product.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-lg border border-slate-300">
              <button
                className="px-3 py-2 text-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1 || outOfStock}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <input
                type="number"
                min={1}
                max={maxQty}
                value={qty}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10)
                  if (Number.isNaN(v)) setQty(1)
                  else setQty(Math.min(maxQty, Math.max(1, v)))
                }}
                className="w-14 border-x border-slate-300 py-2 text-center focus:outline-none"
                aria-label="Quantity"
              />
              <button
                className="px-3 py-2 text-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                disabled={qty >= maxQty || outOfStock}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button className="btn-primary" onClick={onAdd} disabled={outOfStock}>
              {added ? 'Added ✓' : 'Add to cart'}
            </button>
            <button className="btn-secondary" onClick={buyNow} disabled={outOfStock}>
              Buy now
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
