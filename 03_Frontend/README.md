# Frontend — Digital Products Marketplace

React 18 single-page application for the Digital Products Marketplace.

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 18.2 | UI framework |
| React Router | 6.8 | Client-side routing |
| Axios | 1.3 | HTTP client |
| React Hook Form | 7.43 | Form state & validation |
| React Hot Toast | 2.4 | Toast notifications |
| Lucide React | 0.263 | Icon library |
| Tailwind CSS | 3.2 | Utility-first styling |
| Vite | 4.1 | Dev server & build tool |

## Prerequisites

- Node.js 16+
- Backend API running on `http://localhost:8083` (see `02_Backend/`)

## Setup & Run

```bash
cd 03_Frontend

# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Production build → dist/
npm run build

# Preview production build locally
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── auth/           # ProtectedRoute (role-aware guard)
│   ├── common/         # Reusable UI components
│   ├── layout/         # Navbar, Footer
│   └── ErrorBoundary.jsx
├── context/
│   ├── AuthContext.jsx  # Auth state, login/logout, JWT persistence
│   └── CartContext.jsx  # Cart state and operations
├── hooks/              # Custom React hooks
├── pages/
│   ├── auth/           # Login.jsx, Register.jsx
│   ├── dashboard/      # AdminDashboard, SellerDashboard, CustomerDashboard
│   ├── Home.jsx
│   ├── Products.jsx
│   ├── ProductDetail.jsx
│   ├── Categories.jsx
│   ├── Cart.jsx
│   ├── Checkout.jsx
│   ├── Payment.jsx
│   └── PaymentSuccess.jsx
├── services/           # Axios-based API modules
│   ├── api.js          # Axios instance with JWT interceptor
│   ├── authService.js
│   ├── productService.js
│   ├── categoryService.js
│   ├── cartService.js
│   ├── orderService.js
│   ├── customerService.js
│   ├── sellerService.js
│   └── adminService.js
├── utils/
├── App.jsx             # Router, providers, route definitions
├── main.jsx            # Entry point
└── index.css           # Global styles
```

## Routing

| Path | Component | Access |
|---|---|---|
| `/` | Home | Public |
| `/categories` | Categories | Public |
| `/products` | Products | Public |
| `/products/:id` | ProductDetail | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/cart` | Cart | Authenticated |
| `/checkout` | Checkout | Authenticated |
| `/payment` | Payment | Authenticated |
| `/payment-success` | PaymentSuccess | Authenticated |
| `/dashboard/customer` | CustomerDashboard | CUSTOMER only |
| `/dashboard/seller` | SellerDashboard | SELLER only |
| `/dashboard/admin` | AdminDashboard | ADMIN only |

## API Integration

Vite proxies all `/api` requests to the backend during development:

```
Browser → http://localhost:3000/api/... → http://localhost:8083/api/...
```

The Axios instance in `services/api.js` automatically attaches the JWT from `localStorage` to every request via a request interceptor.

## State Management

- `AuthContext` — stores the authenticated user object and JWT; exposes `login`, `logout`, and `register` methods; persists token to `localStorage`.
- `CartContext` — stores cart items; syncs with the backend cart API on load and after mutations.
- Component-level state — managed with `useState` / `useReducer` for page-specific concerns.

## Environment Variables

Create a `.env` file in `03_Frontend/` to override defaults:

```env
VITE_API_URL=http://localhost:8083/api
VITE_APP_NAME=Digital Products Marketplace
```

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server on port 3000 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |

## Production Deployment

Build the app and deploy the `dist/` folder to any static host:

- Netlify / Vercel — drag-and-drop or Git integration
- AWS S3 + CloudFront — static website hosting
- GitHub Pages — with base path configuration in `vite.config.js`

Set `VITE_API_URL` to your production backend URL before building.
