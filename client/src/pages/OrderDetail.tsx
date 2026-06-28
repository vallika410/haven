import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import client, { getErrorMessage } from '../api/client'
import type { Order, OrderResponse } from '../api/types'
import { formatDate, formatPrice } from '../lib/format'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

const statusStyles: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-700',
  pending: 'bg-amber-100 text-amber-700',
  shipped: 'bg-brand-100 text-brand-700',
}

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    if (!id) return
    setLoading(true)
    setError('')
    client
      .get<OrderResponse>(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch((err) => setError(getErrorMessage(err, 'Order not found')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [id])

  if (loading) return <Spinner label="Loading order..." />
  if (error) return <ErrorMessage message={error} onRetry={load} />
  if (!order) return <ErrorMessage message="Order not found" />

  const addr = order.shippingAddress

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="card mb-8 flex flex-col items-start gap-4 border-emerald-200 bg-emerald-50 p-6 sm:flex-row sm:items-center">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald-600 text-white">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold text-emerald-900">Thank you for your order!</h1>
          <p className="text-sm text-emerald-700">
            Order #{order._id.slice(-8).toUpperCase()} placed on {formatDate(order.createdAt)}.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Items</h2>
            <span className={`badge ${statusStyles[order.status] ?? 'bg-slate-100 text-slate-600'}`}>
              {order.status}
            </span>
          </div>
          <ul className="divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <li key={`${item.product}-${idx}`} className="flex items-center gap-4 py-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{item.name}</p>
                  <p className="text-sm text-slate-500">
                    {formatPrice(item.price)} × {item.qty}
                  </p>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatPrice(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-base">
            <span className="font-semibold text-slate-900">Total</span>
            <span className="font-bold text-slate-900">{formatPrice(order.total)}</span>
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-1">
          <div className="card p-6">
            <h2 className="text-lg font-bold text-slate-900">Shipping to</h2>
            <address className="mt-3 text-sm not-italic leading-relaxed text-slate-600">
              {addr.fullName}
              <br />
              {addr.line1}
              <br />
              {addr.city}, {addr.postalCode}
              <br />
              {addr.country}
            </address>
          </div>
          {order.paymentRef && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-slate-900">Payment</h2>
              <p className="mt-2 text-sm text-slate-500">Reference</p>
              <p className="break-all font-mono text-sm text-slate-700">{order.paymentRef}</p>
            </div>
          )}
          <Link to="/orders" className="btn-secondary w-full">
            View all orders
          </Link>
        </aside>
      </div>
    </div>
  )
}
