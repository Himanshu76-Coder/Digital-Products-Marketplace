# Backend — Digital Products Marketplace

Spring Boot 3.2 REST API for the Digital Products Marketplace.

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Java | 17 | Language |
| Spring Boot | 3.2.0 | Application framework |
| Spring Security | (Boot-managed) | Authentication & authorization |
| Spring Data JPA | (Boot-managed) | ORM / database access |
| MySQL Connector/J | (Boot-managed) | Database driver |
| JJWT | 0.11.5 | JWT token generation & validation |
| Commons IO | 2.11.0 | File upload utilities |
| Maven | — | Build tool |

## Prerequisites

- Java 17+
- Maven 3.6+
- MySQL 8.0+ with `digital_pm_db` database created (see `01_Database/`)

## Setup & Run

```bash
cd 02_Backend

# Build
mvn clean install

# Run
mvn spring-boot:run
```

The server starts on **http://localhost:8083** with context path `/api`.

## Configuration

Edit `src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/digital_pm_db
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD:12345}

# JWT
jwt.secret=${JWT_SECRET:your_secret_key_min_64_chars}
jwt.expiration=86400000   # 24 hours in ms

# File storage
file.upload-dir=uploads/

# CORS (matches Vite dev server)
cors.allowed-origins=http://localhost:5173,http://localhost:3000
```

Environment variables `DB_PASSWORD` and `JWT_SECRET` override the defaults when set.

## Project Structure

```
src/main/java/com/marketplace/
├── config/
│   ├── WebSecurityConfig.java      # Security filter chain, CORS, role guards
│   └── DataInitializer.java        # Startup data seeding
├── controller/
│   ├── AuthController.java         # /auth
│   ├── ProductController.java      # /products
│   ├── CategoryController.java     # /categories
│   ├── CartController.java         # /cart
│   ├── OrderController.java        # /orders
│   ├── CustomerController.java     # /customer
│   ├── SellerController.java       # /seller
│   ├── AdminController.java        # /admin
│   └── FileController.java         # /files
├── dto/                            # Request/response DTOs
├── entity/                         # JPA entities (User, Product, Order, …)
├── repository/                     # Spring Data JPA repositories
├── security/                       # JWT filter, entry point, utilities
├── service/                        # Business logic layer
└── DigitalProductsMarketplaceApplication.java
```

## API Reference

All endpoints are prefixed with `/api` (e.g. `http://localhost:8083/api/auth/login`).

### Authentication — `/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Login, returns JWT |
| POST | `/auth/register` | Public | Register new user |

### Products — `/products`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/products` | Public | List all approved products (paginated) |
| GET | `/products/{id}` | Public | Get product by ID |
| GET | `/products/category/{categoryId}` | Public | Products by category |
| GET | `/products/search?keyword=` | Public | Keyword search |
| GET | `/products/featured` | Public | Featured products |
| GET | `/products/my-products` | SELLER | Seller's own products |
| POST | `/products` | SELLER / ADMIN | Create product with file upload |
| PUT | `/products/{id}` | SELLER / ADMIN | Update product |
| DELETE | `/products/{id}` | SELLER / ADMIN | Delete product |

### Categories — `/categories`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/categories` | Public | List all categories |
| GET | `/categories/{id}` | Public | Get category by ID |

### Cart — `/cart`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/cart` | Authenticated | Get cart items |
| POST | `/cart/add/{productId}` | Authenticated | Add product to cart |
| DELETE | `/cart/remove/{productId}` | Authenticated | Remove product from cart |
| DELETE | `/cart/clear` | Authenticated | Clear entire cart |

### Orders — `/orders`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/orders/place` | CUSTOMER | Place order from current cart |

### Customer — `/customer`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/customer/dashboard` | CUSTOMER | Dashboard summary data |
| GET | `/customer/activity` | CUSTOMER | Recent activity |
| GET | `/customer/purchases` | CUSTOMER | Purchase history (paginated) |
| GET | `/customer/orders/{orderId}` | CUSTOMER | Order details |
| GET | `/customer/downloads` | CUSTOMER | Download records |
| POST | `/customer/download/{productId}` | CUSTOMER | Initiate a download |
| GET | `/customer/download-file/{productId}` | CUSTOMER | Stream product file |
| PUT | `/customer/profile` | CUSTOMER | Update profile |
| PUT | `/customer/password` | CUSTOMER | Change password |

### Seller — `/seller`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/seller/stats` | SELLER (ACTIVE) | Product & download stats |
| GET | `/seller/products` | SELLER (ACTIVE) | Seller's products (paginated, filterable by status) |

### Admin — `/admin`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/admin/stats` | ADMIN | Platform summary stats |
| GET | `/admin/analytics` | ADMIN | Full analytics (orders, sales, users) |
| GET | `/admin/users` | ADMIN | All users (paginated, filterable) |
| GET | `/admin/users/pending` | ADMIN | Pending seller registrations |
| GET | `/admin/users/recent` | ADMIN | Recently registered users |
| PUT | `/admin/users/{id}/approve` | ADMIN | Approve a seller |
| PUT | `/admin/users/{id}/reject` | ADMIN | Reject a seller |
| PUT | `/admin/users/{id}/block` | ADMIN | Block a user |
| PUT | `/admin/users/{id}/activate` | ADMIN | Activate a user |
| GET | `/admin/products` | ADMIN | All products (paginated, filterable) |
| PUT | `/admin/products/{id}/approve` | ADMIN | Approve a product |
| PUT | `/admin/products/{id}/block` | ADMIN | Block a product |
| DELETE | `/admin/products/{id}` | ADMIN | Delete a product |
| GET | `/admin/categories` | ADMIN | List categories |
| POST | `/admin/categories` | ADMIN | Create category |
| PUT | `/admin/categories/{id}` | ADMIN | Update category |
| DELETE | `/admin/categories/{id}` | ADMIN | Delete category |

### Files — `/files`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/files/{filename}` | Public | Serve uploaded file (inline) |

## Security

- Passwords hashed with BCrypt.
- JWT tokens expire after 24 hours (configurable via `jwt.expiration`).
- Role-based access enforced via Spring Security `@PreAuthorize`.
- Seller accounts require admin approval (`ACTIVE` status) before accessing seller endpoints.
- File uploads capped at 100 MB per file/request.

## File Storage

Uploaded files are stored in the `uploads/` directory relative to the working directory. Each file is saved with a UUID prefix to avoid name collisions.

For production, replace local storage with a cloud solution such as AWS S3.

## Default Accounts

After running the database seed scripts:

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | ADMIN |
| `seller1` | `admin123` | SELLER |
| `customer1` | `admin123` | CUSTOMER |
