export type Role = 'user' | 'admin'

export interface User {
  _id: string
  name: string
  email: string
  role: Role
  createdAt?: string
}

export interface Product {
  _id: string
  name: string
  slug: string
  description: string
  price: number
  category: string
  image: string
  stock: number
  featured: boolean
  createdAt?: string
}

export interface OrderItem {
  product: string
  name: string
  price: number
  qty: number
  image: string
}

export interface ShippingAddress {
  fullName: string
  line1: string
  city: string
  postalCode: string
  country: string
}

export type OrderStatus = 'paid' | 'pending' | 'shipped'

export interface Order {
  _id: string
  user: string
  items: OrderItem[]
  total: number
  shippingAddress: ShippingAddress
  status: OrderStatus
  paymentRef: string
  createdAt?: string
}

// ---- Request / response payloads ----

export interface AuthResponse {
  token: string
  user: User
}

export interface ProductsResponse {
  products: Product[]
}

export interface ProductResponse {
  product: Product
}

export interface OrdersResponse {
  orders: Order[]
}

export interface OrderResponse {
  order: Order
}

export interface MeResponse {
  user: User
}

export interface UploadResponse {
  url: string
}

export interface CreateOrderPayload {
  items: { productId: string; qty: number }[]
  shippingAddress: ShippingAddress
}

// Fields an admin can set when creating/updating a product.
export interface ProductInput {
  name: string
  slug?: string
  description: string
  price: number
  category: string
  image: string
  stock: number
  featured: boolean
}
