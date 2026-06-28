import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/format'

export default function Cart() {
  const { items, subtotal, updateQty, remove, clear } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-slate-100">
          <svg
            className="h-9 w-9 text-slate-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">Browse the catalog and add something you love.</p>
        <Link to="/catalog" className="btn-primary mt-6">
          Start shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Shopping cart</h1>
        <button className="btn-ghost text-red-600" onClick={clear}>
          Clear cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <ul className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <li key={item.productId} className="card flex gap-4 p-4">
              <Link
                to={`/product/${item.slug}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100"
              >
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <Link
                    to={`/product/${item.slug}`}
                    className="font-semibold text-slate-900 hover:text-brand-700"
                  >
                    {item.name}
                  </Link>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </div>
                <p className="text-sm text-slate-500">{formatPrice(item.price)} each</p>

                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button
                      className="px-3 py-1 text-slate-600 hover:bg-slate-100"
                      onClick={() => updateQty(item.productId, item.qty - 1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm">{item.qty}</span>
                    <button
                      className="px-3 py-1 text-slate-600 hover:bg-slate-100"
                      onClick={() => updateQty(item.productId, item.qty + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="text-sm font-medium text-red-600 hover:underline"
                    onClick={() => remove(item.productId)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="lg:col-span-1">
          <div className="card sticky top-20 p-6">
            <h2 className="text-lg font-bold text-slate-900">Order summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-medium text-slate-900">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Shipping</dt>
                <dd className="font-medium text-emerald-600">Free</dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="font-bold text-slate-900">{formatPrice(subtotal)}</dd>
              </div>
            </dl>
            <button className="btn-primary mt-6 w-full" onClick={() => navigate('/checkout')}>
              Proceed to checkout
            </button>
            <Link to="/catalog" className="btn-ghost mt-2 w-full">
              Continue shopping
            </Link>
            <p className="mt-3 text-center text-xs text-slate-400">
              Taxes and totals are recalculated securely at checkout.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
