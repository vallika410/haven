import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-lg font-extrabold">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-white">
                S
              </span>
              Haven
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              A modern storefront built with React, Vite, TypeScript and Tailwind CSS.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Shop</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/catalog" className="hover:text-brand-700">
                  All products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-brand-700">
                  Cart
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-brand-700">
                  Orders
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/login" className="hover:text-brand-700">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-700">
                  Create account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">About</h4>
            <p className="mt-3 text-sm text-slate-500">
              Demo project. Prices and inventory are for illustration only.
            </p>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-100 pt-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} Haven. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
