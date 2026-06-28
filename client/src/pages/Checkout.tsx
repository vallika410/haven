import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import client, { getErrorMessage } from '../api/client'
import type { CreateOrderPayload, OrderResponse, ShippingAddress } from '../api/types'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { formatPrice } from '../lib/format'

const emptyAddress: ShippingAddress = {
  fullName: '',
  line1: '',
  city: '',
  postalCode: '',
  country: '',
}

export default function Checkout() {
  const { items, subtotal, clear } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [address, setAddress] = useState<ShippingAddress>({
    ...emptyAddress,
    fullName: user?.name ?? '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">Add items before checking out.</p>
        <button className="btn-primary mt-6" onClick={() => navigate('/catalog')}>
          Browse products
        </button>
      </div>
    )
  }

  const update = (key: keyof ShippingAddress, value: string) =>
    setAddress((a) => ({ ...a, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    const payload: CreateOrderPayload = {
      items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
      shippingAddress: address,
    }
    try {
      const { data } = await client.post<OrderResponse>('/orders', payload)
      clear()
      navigate(`/orders/${data.order._id}`, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Checkout failed. Please try again.'))
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-slate-900">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={onSubmit} className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Shipping address</h2>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="fullName">
                Full name
              </label>
              <input
                id="fullName"
                className="input"
                required
                value={address.fullName}
                onChange={(e) => update('fullName', e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="line1">
                Address
              </label>
              <input
                id="line1"
                className="input"
                required
                value={address.line1}
                onChange={(e) => update('line1', e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="city">
                City
              </label>
              <input
                id="city"
                className="input"
                required
                value={address.city}
                onChange={(e) => update('city', e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="postalCode">
                Postal code
              </label>
              <input
                id="postalCode"
                className="input"
                required
                value={address.postalCode}
                onChange={(e) => update('postalCode', e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="country">
                Country
              </label>
              <input
                id="country"
                className="input"
                required
                value={address.country}
                onChange={(e) => update('country', e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary mt-6 w-full" disabled={submitting}>
            {submitting ? 'Placing order...' : `Place order · ${formatPrice(subtotal)}`}
          </button>
          <p className="mt-3 text-center text-xs text-slate-400">
            This is a demo. A mock payment is charged and no real money moves.
          </p>
        </form>

        <aside className="lg:col-span-1">
          <div className="card sticky top-20 p-6">
            <h2 className="text-lg font-bold text-slate-900">Your order</h2>
            <ul className="mt-4 space-y-3">
              {items.map((i) => (
                <li key={i.productId} className="flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
                    <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-slate-900 px-1 text-[11px] font-bold text-white">
                      {i.qty}
                    </span>
                  </div>
                  <span className="flex-1 truncate text-sm text-slate-700">{i.name}</span>
                  <span className="text-sm font-medium text-slate-900">
                    {formatPrice(i.price * i.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-base">
              <span className="font-semibold text-slate-900">Subtotal</span>
              <span className="font-bold text-slate-900">{formatPrice(subtotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
