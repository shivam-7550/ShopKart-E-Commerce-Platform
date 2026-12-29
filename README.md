# ShopKart — Full-Stack E-Commerce Platform (Flipkart-Style)

A complete, realistic e-commerce platform strictly separated into:
- **`backend/`** — Java Spring Boot 3.4, Spring Security, JWT (HS256), MySQL, Spring Data JPA
- **`frontend/`** — React 18, Vite, React Router, Axios, Lucide Icons

---

## Folder Structure

```
E-Commerce-Platform/
├── backend/       # Java Spring Boot + MySQL + JWT Security REST API
│   ├── pom.xml
│   ├── sql/schema.sql
│   └── src/main/java/com/shopkart/
│       ├── config/        # SecurityConfig, DataSeeder (28+ real products)
│       ├── security/      # JwtService, JwtAuthenticationFilter, CurrentUser
│       ├── entity/        # User, Category, Product, CartItem, WishlistItem, Address, Order, OrderItem, Review
│       ├── repository/    # Parameterized Spring Data JPA repositories
│       ├── dto/           # Validated request/response records (no password leaks)
│       ├── exception/     # GlobalExceptionHandler (clean JSON errors)
│       ├── service/       # Auth, Product, Cart, Wishlist, Address, Order, Review, User
│       └── controller/    # REST controllers incl. AdminController (ROLE_ADMIN)
└── frontend/      # React + Vite Flipkart-inspired UI
    ├── package.json
    └── src/
        ├── api/           # Axios client with JWT interceptor & 401 handler
        ├── context/       # Auth, Cart, Wishlist, Toast providers
        ├── components/    # Navbar, Footer, HeroCarousel, ProductCard, ProtectedRoute
        └── pages/         # Home, Products, ProductDetail, Cart, Checkout, Wishlist, Orders, Profile, Login, Register, Admin
```

---

## Features Included

- **Real Flipkart-Style Catalog**: 8 categories & 28 realistic Indian products (iPhone 15, Samsung S24 Ultra, OnePlus 12R, MacBook Air M3, Sony WH-1000XM5, Nike Air Max, Levi's, LG Washing Machine, Wakefit Mattress, Minimalist Serum, etc.) with INR prices, MRPs, discounts, highlights, specifications, stock, seller info, and warranty.
- **Search, Filter & Sort**: Full-text search, category filter, brand filter, min/max price range, rating filter, Deals of the Day toggle, sorting (popularity, price low-high, price high-low, rating, newest), and pagination.
- **JWT Authentication & Security**:
  - Registration (enforces strong passwords, always assigns `ROLE_USER` to prevent privilege escalation)
  - Login with `BCryptPasswordEncoder(12)` password hashing & HMAC-SHA256 JWT tokens
  - Stateless Spring Security filter chain with 401/403 JSON responses
  - Role-based access control (`ADMIN` vs `USER`) via URL rules + `@PreAuthorize`
  - IDOR protection: users can only read/modify their own cart, wishlist, addresses, orders, and reviews
  - Server-side price, coupon, delivery, and stock calculation (never trusts client totals)
  - Security headers (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cache-Control`)
  - Strict CORS allowlist & Bean Validation on all DTOs
  - No stack traces or secrets leaked in API responses
- **Cart, Buy Now & Checkout**: Add to cart, update quantity, remove item, save for later to wishlist, coupon codes (`SAVE10`, `SHOP500`, `WELCOME100`), address book management, payment method selection (`UPI`, `CARD`, `NET_BANKING`, `COD`), transactional stock deduction.
- **Wishlist (Favorites)**: Heart toggle on every card & detail page, dedicated wishlist page with Move to Cart.
- **Orders & Tracking**: Order history with visual progress tracker (`PLACED → CONFIRMED → PACKED → SHIPPED → DELIVERED`), order cancellation with automatic stock restoration.
- **Reviews & Ratings**: Add/delete reviews with Verified Buyer badge and automatic product rating recalculation.
- **Profile Management**: Update profile, manage delivery addresses, change password.
- **Admin Dashboard** (`ROLE_ADMIN`): Store stats (revenue, orders, pending, products, users), Add/Edit/Archive products, update order statuses.

---

## Demo Accounts (Auto-Seeded on First Startup)

| Role     | Email                 | Password     |
| -------- | --------------------- | ------------ |
| Customer | `rahul@shopkart.in`   | `User@1234`  |
| Admin    | `admin@shopkart.in`   | `Admin@1234` |

> **Security Tip:** In production, override `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD`, and `DEMO_USER_PASSWORD` via environment variables (see `backend/.env.example`).

---

## How to Run Locally

### 1. Start MySQL
Make sure MySQL 8 is running on `localhost:3306`. Spring Boot automatically creates `shopkart_db`, all tables, and seeds products on first startup (`createDatabaseIfNotExist=true`).
If your MySQL password is not `root`, set environment variables before starting the backend:
```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```
(Optionally run `backend/sql/schema.sql` if you prefer creating the database manually.)

### 2. Run the Backend (`backend/`)
```powershell
cd backend
mvn spring-boot:run
```
API starts at `http://localhost:8080` (health check: `http://localhost:8080/api/health`).

### 3. Run the Frontend (`frontend/`)
In a new terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser!
