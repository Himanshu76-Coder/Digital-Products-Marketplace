<<<<<<< HEAD
# Digital Products Marketplace

A full-stack web application for buying and selling digital products such as e-books, stock images, audio files, and graphic assets. The platform supports three user roles — Customer, Seller, and Admin — each with a dedicated dashboard and workflow.

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
  - [1. Database](#1-database)
  - [2. Backend](#2-backend)
  - [3. Frontend](#3-frontend)
- [Configuration Reference](#configuration-reference)
- [Running the Application](#running-the-application)
- [Default Accounts](#default-accounts)
- [API Reference](#api-reference)
- [Frontend Routes](#frontend-routes)
- [User Roles & Workflows](#user-roles--workflows)
- [Database Schema](#database-schema)
- [Security](#security)
- [File Storage](#file-storage)
- [Production Deployment](#production-deployment)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│              React SPA  (localhost:3000)                    │
└──────────────────────────┬──────────────────────────────────┘
                           │  HTTP / JSON  (Vite proxy → /api)
┌──────────────────────────▼──────────────────────────────────┐
│               Spring Boot REST API                          │
│               (localhost:8083/api)                          │
│                                                             │
│   Controllers → Services → Repositories → JPA Entities     │
│   Spring Security  (JWT + Role-based access control)        │
└──────────────────────────┬──────────────────────────────────┘
                           │  JDBC / JPA
┌──────────────────────────▼──────────────────────────────────┐
│                  MySQL 8.0+                                 │
│               database: digital_pm_db                       │
└─────────────────────────────────────────────────────────────┘
```

The three layers are fully decoupled:

- The **frontend** is a React SPA that communicates with the backend exclusively through REST API calls. During development, Vite proxies all `/api` requests to the backend.
- The **backend** is a stateless Spring Boot application. It handles authentication, business logic, file management, and database access. It issues JWT tokens — no session state is stored server-side.
- The **database** is a MySQL schema with seven tables. The backend manages the schema via Hibernate (`ddl-auto=update`).

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Java | 17 | Language |
| Spring Boot | 3.2.0 | Application framework |
| Spring Security | Boot-managed | Authentication & authorization |
| Spring Data JPA | Boot-managed | ORM / database access |
| MySQL Connector/J | Boot-managed | Database driver |
| JJWT | 0.11.5 | JWT generation & validation |
| Commons IO | 2.11.0 | File upload utilities |
| Maven | 3.6+ | Build tool |

### Frontend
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

### Database
| Technology | Version |
|---|---|
| MySQL | 8.0+ |

---

## Project Structure

```
Digital-Products-Marketplace/
├── 01_Database/
│   ├── 01_schema.sql          # DDL — creates all tables and indexes
│   ├── 02_sample_data.sql     # Seed data — categories, users, products
│   └── README.md
│
├── 02_Backend/
│   ├── src/main/java/com/marketplace/
│   │   ├── config/            # Security config, data initializer
│   │   ├── controller/        # REST controllers (one per domain)
│   │   ├── dto/               # Request / response DTOs
│   │   ├── entity/            # JPA entities
│   │   ├── repository/        # Spring Data JPA repositories
│   │   ├── security/          # JWT filter, entry point, utilities
│   │   └── service/           # Business logic layer
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── uploads/               # Uploaded product files (runtime)
│   ├── pom.xml
│   └── README.md
│
├── 03_Frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI components & layout
│   │   ├── context/           # AuthContext, CartContext
│   │   ├── hooks/             # Custom React hooks
│   │   ├── pages/             # Page components & dashboards
│   │   ├── services/          # Axios API service modules
│   │   ├── utils/             # Utility functions
│   │   ├── App.jsx            # Root component, router, providers
│   │   └── main.jsx           # Entry point
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── README.md
│
└── README.md                  ← you are here
```

---

## Prerequisites

Make sure the following are installed before proceeding:

| Tool | Version | Required for |
|---|---|---|
| MySQL | 8.0+ | Database |
| Java JDK | 17+ | Backend |
| Maven | 3.6+ | Backend build |
| Node.js | 16+ | Frontend |
| npm | 8+ | Frontend packages |

---

## Installation & Setup

Follow these steps in order. Each layer depends on the one before it.

### 1. Database

```bash
cd 01_Database

# Create the schema and all tables
mysql -u root -p < 01_schema.sql

# Insert categories, sample users, and sample products
mysql -u root -p < 02_sample_data.sql

# Verify — should list 7 tables
mysql -u root -p -e "USE digital_pm_db; SHOW TABLES;"
```

### 2. Backend

```bash
cd 02_Backend

# (Optional) Set environment variables to override defaults
# Windows
set DB_PASSWORD=your_mysql_password
set JWT_SECRET=your_secret_key_at_least_64_characters_long

# macOS / Linux
export DB_PASSWORD=your_mysql_password
export JWT_SECRET=your_secret_key_at_least_64_characters_long

# Build
mvn clean install

# Run
mvn spring-boot:run
```

The API will be available at `http://localhost:8083/api`.

> If you skip the environment variables, the defaults from `application.properties` are used (`DB_PASSWORD=12345`). Change these before any non-local deployment.

### 3. Frontend

```bash
cd 03_Frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## Configuration Reference

### Backend — `02_Backend/src/main/resources/application.properties`

```properties
# ── Database ──────────────────────────────────────────────────
spring.datasource.url=jdbc:mysql://localhost:3306/digital_pm_db
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD:12345}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# ── JPA ───────────────────────────────────────────────────────
spring.jpa.hibernate.ddl-auto=update
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect

# ── Server ────────────────────────────────────────────────────
server.port=8083
server.servlet.context-path=/api

# ── JWT ───────────────────────────────────────────────────────
jwt.secret=${JWT_SECRET:mySecretKey123456789012345678901234567890123456789012345678901234567890}
jwt.expiration=86400000

# ── File Upload ───────────────────────────────────────────────
spring.servlet.multipart.max-file-size=100MB
spring.servlet.multipart.max-request-size=100MB
file.upload-dir=uploads/

# ── CORS ──────────────────────────────────────────────────────
cors.allowed-origins=http://localhost:5173,http://localhost:3000
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
cors.allowed-headers=*
```

### Frontend — `03_Frontend/.env` (optional)

Create this file to override the defaults used by the Vite dev server:

```env
VITE_API_URL=http://localhost:8083/api
VITE_APP_NAME=Digital Products Marketplace
```

> `.env` is listed in `.gitignore` and will not be committed.

---

## Running the Application

Once all three layers are set up, the full application requires three processes running simultaneously:

| Process | Command | URL |
|---|---|---|
| MySQL | *(running as a service)* | `localhost:3306` |
| Spring Boot API | `mvn spring-boot:run` (in `02_Backend/`) | `http://localhost:8083/api` |
| React Dev Server | `npm run dev` (in `03_Frontend/`) | `http://localhost:3000` |

Open `http://localhost:3000` in your browser to use the application.

---

## Default Accounts

All seed accounts use the password `admin123`.

| Username | Email | Role | Notes |
|---|---|---|---|
| `admin` | admin@marketplace.com | ADMIN | Full platform access |
| `seller1` | seller@example.com | SELLER | Pre-approved, can list products |
| `customer1` | customer@example.com | CUSTOMER | Can browse, purchase, and download |

---

## API Reference

All endpoints are served under the base URL `http://localhost:8083/api`.

### Authentication — `/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Login, returns JWT token |
| POST | `/auth/register` | Public | Register a new user account |

### Products — `/products`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/products` | Public | List approved products (paginated) |
| GET | `/products/{id}` | Public | Get product by ID |
| GET | `/products/category/{categoryId}` | Public | Products by category |
| GET | `/products/search?keyword=` | Public | Keyword search |
| GET | `/products/featured` | Public | Featured products |
| GET | `/products/my-products` | SELLER | Seller's own products |
| POST | `/products` | SELLER / ADMIN | Create product with file upload |
| PUT | `/products/{id}` | SELLER / ADMIN | Update product |
| DELETE | `/products/{id}` | SELLER / ADMIN | Delete product |

### Categories — `/categories`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/categories` | Public | List all categories |
| GET | `/categories/{id}` | Public | Get category by ID |

### Cart — `/cart`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/cart` | Authenticated | Get current cart |
| POST | `/cart/add/{productId}` | Authenticated | Add product to cart |
| DELETE | `/cart/remove/{productId}` | Authenticated | Remove product from cart |
| DELETE | `/cart/clear` | Authenticated | Clear entire cart |

### Orders — `/orders`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/orders/place` | CUSTOMER | Place order from current cart |

### Customer — `/customer`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/customer/dashboard` | CUSTOMER | Dashboard summary |
| GET | `/customer/activity` | CUSTOMER | Recent activity |
| GET | `/customer/purchases` | CUSTOMER | Purchase history (paginated) |
| GET | `/customer/orders/{orderId}` | CUSTOMER | Order details |
| GET | `/customer/downloads` | CUSTOMER | Download records |
| POST | `/customer/download/{productId}` | CUSTOMER | Initiate a download |
| GET | `/customer/download-file/{productId}` | CUSTOMER | Stream product file |
| PUT | `/customer/profile` | CUSTOMER | Update profile |
| PUT | `/customer/password` | CUSTOMER | Change password |

### Seller — `/seller`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/seller/stats` | SELLER (ACTIVE) | Product & download statistics |
| GET | `/seller/products` | SELLER (ACTIVE) | Own products (paginated, filterable by status) |

### Admin — `/admin`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/admin/stats` | ADMIN | Platform summary stats |
| GET | `/admin/analytics` | ADMIN | Full analytics (orders, revenue, users) |
| GET | `/admin/users` | ADMIN | All users (paginated, filterable by role/status/search) |
| GET | `/admin/users/pending` | ADMIN | Pending seller registrations |
| GET | `/admin/users/recent` | ADMIN | Recently registered users |
| PUT | `/admin/users/{id}/approve` | ADMIN | Approve a seller |
| PUT | `/admin/users/{id}/reject` | ADMIN | Reject a seller |
| PUT | `/admin/users/{id}/block` | ADMIN | Block a user |
| PUT | `/admin/users/{id}/activate` | ADMIN | Activate a user |
| GET | `/admin/products` | ADMIN | All products (paginated, filterable by status/search) |
| PUT | `/admin/products/{id}/approve` | ADMIN | Approve a product listing |
| PUT | `/admin/products/{id}/block` | ADMIN | Block a product listing |
| DELETE | `/admin/products/{id}` | ADMIN | Delete a product |
| GET | `/admin/categories` | ADMIN | List all categories |
| POST | `/admin/categories` | ADMIN | Create a category |
| PUT | `/admin/categories/{id}` | ADMIN | Update a category |
| DELETE | `/admin/categories/{id}` | ADMIN | Delete a category |

### Files — `/files`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/files/{filename}` | Public | Serve an uploaded file inline |

---

## Frontend Routes

| Path | Page | Access |
|---|---|---|
| `/` | Home | Public |
| `/categories` | Categories | Public |
| `/products` | Products | Public |
| `/products/:id` | Product Detail | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/cart` | Cart | Authenticated |
| `/checkout` | Checkout | Authenticated |
| `/payment` | Payment | Authenticated |
| `/payment-success` | Payment Success | Authenticated |
| `/dashboard/customer` | Customer Dashboard | CUSTOMER only |
| `/dashboard/seller` | Seller Dashboard | SELLER only |
| `/dashboard/admin` | Admin Dashboard | ADMIN only |

---

## User Roles & Workflows

### Customer
1. Register an account (role defaults to `CUSTOMER`, status `ACTIVE`).
2. Browse products by category or keyword search.
3. Add products to cart and proceed to checkout.
4. Place an order — cart is converted to an order and download records are created.
5. Download purchased products from the Customer Dashboard (max 5 downloads per product).

### Seller
1. Register and select the Seller role — account starts with status `PENDING`.
2. Wait for Admin approval — status changes to `ACTIVE`.
3. Upload digital products (file + thumbnail + metadata) — products start as `PENDING`.
4. Wait for Admin to approve each product listing — status changes to `APPROVED`.
5. Monitor product performance and download counts from the Seller Dashboard.

### Admin
1. Log in with the admin account.
2. Review and approve or reject pending seller registrations.
3. Review and approve or block pending product listings.
4. Manage all users (block / activate) and all products (approve / block / delete).
5. Manage product categories (create / update / delete).
6. View platform-wide analytics: total orders, revenue, user counts, product counts.

---

## Database Schema

### Tables

| Table | Description |
|---|---|
| `users` | All accounts. Role: `CUSTOMER`, `SELLER`, `ADMIN`. Status: `ACTIVE`, `PENDING`, `BLOCKED`. |
| `categories` | Product categories: E-Books, Images, Audio Files, Graphics. |
| `products` | Digital product listings with file metadata. Status: `PENDING`, `APPROVED`, `BLOCKED`. |
| `orders` | Purchase orders. Status: `PENDING`, `COMPLETED`, `CANCELLED`. |
| `order_items` | Line items within an order; stores price at time of purchase. |
| `downloads` | Per-user download records with a unique token, expiry, and max download count (5). |
| `cart` | Shopping cart; enforces a unique constraint on `(user_id, product_id)`. |

### Entity Relationships

```
users ──< products     (seller_id)
users ──< orders       (user_id)
users ──< cart         (user_id)
users ──< downloads    (user_id)

categories ──< products (category_id)

orders ──< order_items  (order_id)
products ──< order_items (product_id)

orders ──< downloads    (order_id)
products ──< downloads  (product_id)
products ──< cart       (product_id)
```

---

## Security

- **Passwords** are hashed with BCrypt before storage.
- **JWT tokens** are issued on login and expire after 24 hours (`jwt.expiration=86400000` ms). The secret key is configurable via the `JWT_SECRET` environment variable.
- **Role-based access control** is enforced server-side using Spring Security `@PreAuthorize` annotations on every protected endpoint.
- **Seller approval gate** — seller accounts start as `PENDING` and cannot access seller endpoints until an admin sets their status to `ACTIVE`.
- **Product moderation** — uploaded products start as `PENDING` and are only visible to buyers after an admin approves them.
- **File upload limits** — 100 MB per file and per request.
- **CORS** is restricted to `http://localhost:3000` and `http://localhost:5173` in development. Update `cors.allowed-origins` for production.

---

## File Storage

Uploaded product files and thumbnails are stored in the `02_Backend/uploads/` directory. Each file is prefixed with a UUID to prevent name collisions.

```
uploads/
└── <uuid>_<original-filename>.<ext>
```

Files are served publicly via `GET /api/files/{filename}`. For production, replace local disk storage with a cloud object store (e.g. AWS S3) and update the file service accordingly.

---

## Production Deployment

### Backend

```bash
cd 02_Backend
mvn clean package
java -jar target/digital-products-marketplace-1.0.0.jar \
  --spring.datasource.password=$DB_PASSWORD \
  --jwt.secret=$JWT_SECRET \
  --cors.allowed-origins=https://your-frontend-domain.com
```

### Frontend

```bash
cd 03_Frontend

# Set the production API URL
echo "VITE_API_URL=https://your-api-domain.com/api" > .env

npm run build
# Deploy the dist/ folder to your static host
```

The `dist/` folder can be deployed to Netlify, Vercel, AWS S3 + CloudFront, or any static hosting provider.

### Checklist before going live

- [ ] Replace the default `JWT_SECRET` with a strong, randomly generated key (64+ characters).
- [ ] Replace the default `DB_PASSWORD`.
- [ ] Set `spring.jpa.hibernate.ddl-auto=validate` (or `none`) in production.
- [ ] Update `cors.allowed-origins` to your production frontend URL.
- [ ] Move file storage from local disk to a cloud object store.
- [ ] Enable HTTPS on both the API server and the frontend host.
- [ ] Set `VITE_API_URL` to the production backend URL before building the frontend.
=======
# Digital-Products-Marketplace
>>>>>>> 36ad1a8b0883cb3147252e4d7820c7bccc307be2
