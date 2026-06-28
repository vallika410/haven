# Haven — Client

A modern e-commerce storefront built with **React 18 + Vite 5 + TypeScript + Tailwind CSS v3**.
State is handled with React Context (auth + cart); data comes from the Haven API
described in [`../API_CONTRACT.md`](../API_CONTRACT.md).

## Features

- Home page with hero, featured products, and full catalog
- Catalog with live search + category filtering (URL-driven)
- Product detail with quantity selector and stock display
- Cart with quantity editing, subtotal, and localStorage persistence
- Authenticated checkout (`POST /orders`) → order confirmation page
- Login / Register with JWT persisted in localStorage
- Order history and order detail
- Admin dashboard: full product CRUD with image upload (`POST /uploads`, field `file`)
- Protected and admin-only routes, loading + error states on every fetch

## Getting started

```bash
npm install
npm run dev
```

The dev server runs at <http://localhost:5173>.

By default the client talks to `http://localhost:4000/api`. To point it elsewhere,
create a `.env` (see `.env.example`):

```bash
VITE_API_URL=http://localhost:4000/api
```

### Demo accounts (after running `npm run seed` in the server)

- Admin: `admin@haven.dev` / `admin1234`
- User: `demo@haven.dev` / `demo1234`

## Scripts

| Command           | Description                              |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Start the Vite dev server                |
| `npm run build`   | Type-check (`tsc`) and build to `dist/`  |
| `npm run preview` | Preview the production build locally     |

## Docker

The client builds to static files and is served by nginx on port 80.
`VITE_API_URL` is baked in at build time via a build arg:

```bash
docker build --build-arg VITE_API_URL=http://localhost:4000/api -t haven-client .
docker run -p 5173:80 haven-client
```

The included `nginx.conf` handles SPA routing (`try_files` fallback to `index.html`).
The repo-root `docker-compose.yml` wires the client, server, and MongoDB together.

## Tech stack

- Vite 5, React 18, TypeScript 5
- React Router v6
- Axios (token attached via request interceptor)
- Tailwind CSS v3 (`tailwind.config.js` + `postcss.config.js`)
