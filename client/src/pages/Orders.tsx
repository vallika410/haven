import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client, { getErrorMessage } from '../api/client'
import type { Order, OrdersResponse } from '../api/types'
import { formatDate, formatPrice } from '../lib/format'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'

const statusStyles: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-700',
  pending: 'bg-amber-100 text-amber-700',
  shipped: 'bg-brand-100 text-brand-700',
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    client
      .get<OrdersResponse>('/orders')
      .then(({ data }) => setOrders(data.orders))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load orders')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  if (loading) return <Spinner label="Loading your orders..." />
  if (error) return <ErrorMessage message={error} onRetry={load} />

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-slate-900">My orders</h1>

      {orders.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-lg font-medium text-slate-700">No orders yet</p>
          <p className="mt-1 text-sm text-slate-500">When you place an order, it'll show up here.</p>
          <Link to="/catalog" className="btn-primary mt-6">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order._id}>
              <Link
                to={`/orders/${order._id}`}
                className="card flex items-center justify-between gap-4 p-5 transition-shadow hover:shadow-lg"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-sm text-slate-500">
                    {formatDate(order.createdAt)} · {order.items.length} item
                    {order.items.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`badge ${statusStyles[order.status] ?? 'bg-slate-100 text-slate-600'}`}>
                    {order.status}
                  </span>
                  <span className="font-bold text-slate-900">{formatPrice(order.total)}</span>
                  <span className="text-slate-400">→</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
