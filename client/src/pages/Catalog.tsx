import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import client, { getErrorMessage } from '../api/client'
import type { Product, ProductsResponse } from '../api/types'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const category = searchParams.get('category') ?? ''

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState(search)

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  const load = () => {
    setLoading(true)
    setError('')
    const params: Record<string, string> = {}
    if (search) params.search = search
    if (category) params.category = category
    client
      .get<ProductsResponse>('/products', { params })
      .then(({ data }) => setProducts(data.products))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load products')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [search, category])

  // Derive the category list from the currently loaded products (good enough for the demo).
  const categories = useMemo(() => {
    const set = new Set<string>()
    products.forEach((p) => set.add(p.category))
    return Array.from(set).sort()
  }, [products])

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  const onSearchSubmit = (e: FormEvent) => {
    e.preventDefault()
    updateParam('search', searchInput.trim())
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Catalog</h1>
        <p className="text-sm text-slate-500">Find exactly what you're looking for.</p>
      </header>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form onSubmit={onSearchSubmit} className="relative flex-1">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="input pl-10"
            aria-label="Search products"
          />
          <svg
            className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-slate-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </form>

        <select
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
          className="input sm:w-56"
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
          {/* Keep an active category visible even if not in the current result set */}
          {category && !categories.includes(category) && (
            <option value={category}>{category}</option>
          )}
        </select>

        {(search || category) && (
          <button
            className="btn-secondary"
            onClick={() => setSearchParams(new URLSearchParams())}
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <Spinner label="Loading products..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg font-medium text-slate-700">No products found</p>
          <p className="mt-1 text-sm text-slate-500">Try a different search or category.</p>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-500">{products.length} results</p>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
