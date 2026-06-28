import { useEffect, useRef, useState, type FormEvent } from 'react'
import client, { API_URL, getErrorMessage } from '../api/client'
import type {
  Product,
  ProductInput,
  ProductResponse,
  ProductsResponse,
  UploadResponse,
} from '../api/types'
import { formatPrice } from '../lib/format'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

const emptyForm: ProductInput = {
  name: '',
  slug: '',
  description: '',
  price: 0,
  category: '',
  image: '',
  stock: 0,
  featured: false,
}

// Resolve an upload URL that may be returned as a relative path (/uploads/x.png).
function resolveImageUrl(url: string): string {
  if (!url) return url
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url
  const origin = API_URL.replace(/\/api\/?$/, '')
  return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
}

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<ProductInput>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const load = () => {
    setLoading(true)
    setError('')
    client
      .get<ProductsResponse>('/products')
      .then(({ data }) => setProducts(data.products))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load products')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (p: Product) => {
    setEditingId(p._id)
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      category: p.category,
      image: p.image,
      stock: p.stock,
      featured: p.featured,
    })
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving || uploading) return
    setModalOpen(false)
  }

  const update = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setFormError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await client.post<UploadResponse>('/uploads', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      update('image', data.url)
    } catch (err) {
      setFormError(getErrorMessage(err, 'Image upload failed'))
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')

    // Drop an empty slug so the server can auto-generate one.
    const payload: ProductInput = { ...form }
    if (!payload.slug?.trim()) delete (payload as Partial<ProductInput>).slug

    try {
      if (editingId) {
        await client.put<ProductResponse>(`/products/${editingId}`, payload)
      } else {
        await client.post<ProductResponse>('/products', payload)
      }
      setModalOpen(false)
      load()
    } catch (err) {
      setFormError(getErrorMessage(err, 'Failed to save product'))
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    try {
      await client.delete(`/products/${p._id}`)
      setProducts((prev) => prev.filter((x) => x._id !== p._id))
    } catch (err) {
      alert(getErrorMessage(err, 'Failed to delete product'))
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin dashboard</h1>
          <p className="text-sm text-slate-500">Manage your product catalog.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          + New product
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading products..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                      No products yet. Create your first one.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-slate-100">
                            <img
                              src={resolveImageUrl(p.image)}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{p.name}</p>
                            <p className="truncate text-xs text-slate-400">{p.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.category}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {formatPrice(p.price)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            p.stock <= 0
                              ? 'text-red-600'
                              : p.stock <= 5
                                ? 'text-amber-600'
                                : 'text-slate-600'
                          }
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {p.featured ? (
                          <span className="badge bg-brand-100 text-brand-700">Yes</span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => openEdit(p)}>
                            Edit
                          </button>
                          <button
                            className="btn-danger px-3 py-1.5 text-xs"
                            onClick={() => onDelete(p)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit product' : 'New product'}
              </h2>
              <button
                className="text-slate-400 hover:text-slate-700"
                onClick={closeModal}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={onSubmit} className="px-6 py-5">
              {formError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="p-name">
                    Name
                  </label>
                  <input
                    id="p-name"
                    className="input"
                    required
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                  />
                </div>

                <div>
                  <label className="label" htmlFor="p-slug">
                    Slug <span className="text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="p-slug"
                    className="input"
                    placeholder="auto-generated"
                    value={form.slug}
                    onChange={(e) => update('slug', e.target.value)}
                  />
                </div>

                <div>
                  <label className="label" htmlFor="p-category">
                    Category
                  </label>
                  <input
                    id="p-category"
                    className="input"
                    required
                    value={form.category}
                    onChange={(e) => update('category', e.target.value)}
                  />
                </div>

                <div>
                  <label className="label" htmlFor="p-price">
                    Price (USD)
                  </label>
                  <input
                    id="p-price"
                    type="number"
                    step="0.01"
                    min="0"
                    className="input"
                    required
                    value={form.price}
                    onChange={(e) => update('price', parseFloat(e.target.value) || 0)}
                  />
                </div>

                <div>
                  <label className="label" htmlFor="p-stock">
                    Stock
                  </label>
                  <input
                    id="p-stock"
                    type="number"
                    min="0"
                    className="input"
                    required
                    value={form.stock}
                    onChange={(e) => update('stock', parseInt(e.target.value, 10) || 0)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="label" htmlFor="p-desc">
                    Description
                  </label>
                  <textarea
                    id="p-desc"
                    className="input min-h-24"
                    required
                    value={form.description}
                    onChange={(e) => update('description', e.target.value)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="label">Product image</label>
                  <div className="flex items-start gap-4">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      {form.image ? (
                        <img
                          src={resolveImageUrl(form.image)}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-xs text-slate-400">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={onUpload}
                        className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
                      />
                      {uploading && (
                        <p className="mt-2 text-sm text-slate-500">Uploading…</p>
                      )}
                      <input
                        className="input mt-2"
                        placeholder="…or paste an image URL"
                        value={form.image}
                        onChange={(e) => update('image', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      checked={form.featured}
                      onChange={(e) => update('featured', e.target.checked)}
                    />
                    Feature this product on the home page
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={closeModal}
                  disabled={saving || uploading}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving || uploading}>
                  {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
