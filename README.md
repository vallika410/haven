# 🛍️ Haven — Full-Stack E-Commerce Platform

A production-style e-commerce application: browse a catalog, manage a cart, check out securely, and administer products through a dedicated dashboard. Built as a **MERN** stack with JWT authentication, image uploads to **AWS S3** (with a local-disk fallback so it runs anywhere), and a one-command **Docker Compose** setup.

> Live demo credentials (after seeding): `admin@haven.dev` / `admin1234` · `demo@haven.dev` / `demo1234`

---

## ✨ Features

- **Storefront** — featured + full catalog, search, category filters, product detail pages
- **Cart & checkout** — persistent cart, shipping form, server-side price recomputation (the client can never set its own total)
- **Authentication** — register / login with JWT (7-day tokens), bcrypt-hashed passwords, role-based access (`user` / `admin`)
- **Admin dashboard** — full product CRUD with drag-to-upload product images
- **Image uploads** — AWS S3 when configured, automatic local-disk fallback otherwise
- **Orders** — order history per user, server validates stock and decrements inventory atomically per line item
- **Hardened API** — Helmet, CORS allow-list, rate limiting on auth, centralized error handling
- **Fully containerized** — `docker compose up` brings up MongoDB, the API, and the web client

## 🧱 Tech Stack

| Layer    | Technologies |
|----------|--------------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, React Router, Axios |
| Backend  | Node.js, Express, JWT, bcrypt, Multer |
| Database | MongoDB + Mongoose |
| Storage  | AWS S3 (`@aws-sdk/client-s3`) with local-disk fallback |
| DevOps   | Docker, Docker Compose, Nginx (client) |

## 🏗️ Architecture

```
┌──────────────┐      ┌──────────────────┐      ┌────────────┐
│  React SPA   │ ───▶ │  Express REST API │ ───▶ │  MongoDB   │
│ (Vite+Nginx) │ ◀─── │   JWT · RBAC      │ ◀─── │ (Mongoose) │
└──────────────┘      └─────────┬────────┘      └────────────┘
                                │
                          ┌─────▼─────┐
                          │  AWS S3   │  (or local /uploads)
                          └───────────┘
```

See [`API_CONTRACT.md`](API_CONTRACT.md) for the full endpoint reference.

## 🚀 Quick Start (Docker — recommended)

```bash
git clone https://github.com/vallika410/haven.git
cd haven
docker compose up -d --build      # starts mongo + api + client
docker compose exec server npm run seed   # seed demo data + accounts
```

- Storefront → http://localhost:5173
- API → http://localhost:4000/api

Stop with `docker compose down`.

## 🛠️ Local Development (without Docker)

```bash
# 1. MongoDB must be running locally on :27017

# 2. API
cd server
npm install
cp ../.env.example .env        # adjust if needed
npm run seed                   # seed demo data
npm run dev                    # http://localhost:4000

# 3. Client (new terminal)
cd client
npm install
npm run dev                    # http://localhost:5173
```

## 🔑 Environment Variables

See [`.env.example`](.env.example). AWS S3 is **optional** — leave the S3 vars blank and uploads are stored on local disk so the app runs with zero cloud setup.

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `CLIENT_ORIGIN` | Allowed CORS origin(s) |
| `S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | S3 uploads (optional) |
| `VITE_API_URL` | API base URL for the client |

## 📁 Project Structure

```
haven/
├── docker-compose.yml      # mongo + server + client
├── API_CONTRACT.md         # REST API reference
├── server/                 # Express API
│   └── src/
│       ├── models/         # User, Product, Order (Mongoose)
│       ├── controllers/    # auth, product, order, upload
│       ├── routes/         # /api/{auth,products,orders,uploads}
│       ├── middleware/     # JWT auth, RBAC, upload, errors
│       └── utils/storage.js# S3 / local-disk abstraction
└── client/                 # React + Vite + Tailwind SPA
    └── src/
        ├── pages/          # Home, Catalog, Cart, Checkout, Admin…
        ├── components/     # Navbar, ProductCard, route guards…
        ├── context/        # Auth + Cart contexts
        └── api/            # axios client + types
```

## 📝 License

MIT
