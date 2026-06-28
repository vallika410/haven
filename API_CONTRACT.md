# API Contract — Haven E-Commerce Platform

Base URL: `http://localhost:4000/api`

All responses are JSON. Errors use shape: `{ "message": string }` with appropriate HTTP status.
Auth uses a JWT Bearer token: `Authorization: Bearer <token>`.

## Models

### User
```
{ _id, name, email, role: "user" | "admin", createdAt }
```

### Product
```
{ _id, name, slug, description, price (number, USD), category,
  image (string URL), stock (number), featured (bool), createdAt }
```

### Order
```
{ _id, user (id), items: [{ product (id), name, price, qty, image }],
  total (number), shippingAddress: { fullName, line1, city, postalCode, country },
  status: "paid" | "pending" | "shipped", paymentRef (string), createdAt }
```

## Auth — `/api/auth`
- `POST /register` body `{ name, email, password }` → `201 { token, user }`
- `POST /login` body `{ email, password }` → `200 { token, user }`
- `GET /me` (auth) → `200 { user }`

## Products — `/api/products`
- `GET /` query `?search=&category=&featured=true` → `200 { products: Product[] }`
- `GET /:slug` → `200 { product }`
- `POST /` (admin) body Product fields → `201 { product }`
- `PUT /:id` (admin) → `200 { product }`
- `DELETE /:id` (admin) → `200 { message }`

## Orders — `/api/orders`
- `POST /` (auth) body `{ items: [{ productId, qty }], shippingAddress }`
  → server recomputes prices from DB, mock-charges, decrements stock
  → `201 { order }`
- `GET /` (auth) → `200 { orders }` (own orders; admin sees all)
- `GET /:id` (auth) → `200 { order }`

## Uploads — `/api/uploads`
- `POST /` (admin, multipart form field `file`) → `201 { url }`
  Uses AWS S3 when `S3_BUCKET` + AWS creds are set; otherwise saves to
  local `/uploads` served statically at `/uploads/<file>` (keeps it runnable
  without AWS).

## Seed
`npm run seed` in server: creates admin `admin@haven.dev` / `admin1234`,
a demo user `demo@haven.dev` / `demo1234`, and ~8 products.

## Conventions
- Prices stored as numbers (USD), shown with 2 decimals on client.
- Server is the source of truth for prices/totals (client never sets total).
- CORS allows the client origin (default `http://localhost:5173`).
