import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client, { getErrorMessage } from '../api/client'
import type { Product, ProductsResponse } from '../api/types'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([])
  const [all, setAll] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    Promise.all([
      client.get<ProductsResponse>('/products', { params: { featured: 'true' } }),
      client.get<ProductsResponse>('/products'),
    ])
      .then(([f, a]) => {
        setFeatured(f.data.products)
        setAll(a.data.products)
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load products')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-br from-brand-600 to-brand-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="badge bg-white/15 text-white">New season · Free shipping</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Your haven for modern living.
            </h1>
            <p className="mt-4 text-lg text-brand-100">
              Curated tech, home and lifestyle products. Quality you can feel, prices you'll love.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/catalog" className="btn bg-white text-brand-700 hover:bg-brand-50">
                Shop the catalog
              </Link>
              <a href="#featured" className="btn border border-white/40 text-white hover:bg-white/10">
                See featured
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <Spinner label="Loading products..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={load} />
        ) : (
          <>
            {featured.length > 0 && (
              <section id="featured" className="scroll-mt-20">
                <div className="mb-6 flex items-end justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Featured products</h2>
                    <p className="text-sm text-slate-500">Hand-picked favorites this week.</p>
                  </div>
                  <Link to="/catalog" className="text-sm font-semibold text-brand-700 hover:underline">
                    View all →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                  {featured.map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
              </section>
            )}

            <section className="mt-16">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Browse everything</h2>
                <p className="text-sm text-slate-500">{all.length} products available.</p>
              </div>
              {all.length === 0 ? (
                <p className="py-12 text-center text-slate-500">No products yet. Check back soon.</p>
              ) : (
                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                  {all.map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  )
}
