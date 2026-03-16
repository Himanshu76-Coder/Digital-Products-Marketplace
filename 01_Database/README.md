# Database — Digital Products Marketplace

MySQL 8.0+ schema and seed data for the Digital Products Marketplace.

## Prerequisites

- MySQL 8.0+
- MySQL CLI or MySQL Workbench

## Setup

```bash
# 1. Create schema and tables
mysql -u root -p < 01_schema.sql

# 2. Insert sample data
mysql -u root -p < 02_sample_data.sql

# 3. Verify
mysql -u root -p -e "USE digital_pm_db; SHOW TABLES;"
```

## Schema Overview

| Table | Description |
|---|---|
| `users` | Accounts with roles: `CUSTOMER`, `SELLER`, `ADMIN` and statuses: `ACTIVE`, `PENDING`, `BLOCKED` |
| `categories` | Product categories (E-Books, Images, Audio Files, Graphics) |
| `products` | Digital products with file metadata and approval status (`PENDING`, `APPROVED`, `BLOCKED`) |
| `orders` | Purchase orders per user with status: `PENDING`, `COMPLETED`, `CANCELLED` |
| `order_items` | Individual line items within an order, storing price at time of purchase |
| `downloads` | Secure download records with token, expiry, and per-user download count limits (max 5) |
| `cart` | Shopping cart items per user; enforces unique user–product pairs |

### Entity Relationships

```
users ──< products (seller_id)
users ──< orders  (user_id)
users ──< cart    (user_id)
users ──< downloads (user_id)

categories ──< products (category_id)

orders ──< order_items (order_id)
products ──< order_items (product_id)

orders ──< downloads (order_id)
products ──< downloads (product_id)
products ──< cart (product_id)
```

## Sample Accounts

All seed accounts use the password `admin123` (BCrypt-hashed in `02_sample_data.sql`).

| Username | Email | Role |
|---|---|---|
| `admin` | admin@marketplace.com | `ADMIN` |
| `seller1` | seller@example.com | `SELLER` |
| `customer1` | customer@example.com | `CUSTOMER` |

## Sample Products (seeded)

| Product | Category | Price | Status |
|---|---|---|---|
| Complete Java Guide | E-Books | $29.99 | APPROVED |
| Stock Photo Pack | Images | $19.99 | APPROVED |
| Relaxing Music Collection | Audio Files | $15.99 | APPROVED |
| Logo Design Templates | Graphics | $39.99 | APPROVED |

## Spring Boot Configuration

Add the following to `application.properties` in the backend:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/digital_pm_db
spring.datasource.username=root
spring.datasource.password=your_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
```
