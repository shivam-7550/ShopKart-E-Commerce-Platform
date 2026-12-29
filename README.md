<div align="center">

# 🛒 ShopKart — Full-Stack E-Commerce Platform

**A Flipkart-inspired, production-structured e-commerce platform built with Java Spring Boot, React, MySQL & JWT Security.**

[![Java](https://img.shields.io/badge/Java-21%2F23-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![JWT](https://img.shields.io/badge/Security-JWT%20%2B%20BCrypt--12-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)

</div>

---

## ✨ Overview

**ShopKart** separates the public promotional experience from the authenticated shopping experience:
- **Before Login (`/`)**: Visitors see a dedicated **Landing Page** featuring festival sale banners, category advertisements, brand highlights, customer testimonials, and a live **Contact Us** form backed by MySQL.
- **After Login (`/`, `/products`, `/cart`, `/checkout`, `/orders`)**: Customers unlock the full Flipkart-style storefront with 28+ seeded products, live search autocomplete, advanced filters, personalized interest recommendations, wishlist, cart, Buy Now checkout, order tracking, and reviews.
- **Admin Console (`/admin`)**: Role-protected (`ROLE_ADMIN`) seller/admin hub with real-time KPIs, order status workflow, product & stock management, category CRUD, user moderation, review moderation, and contact inquiry resolution.

---

## 🧱 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 21+, Spring Boot 3.4.3, Spring Web, Spring Data JPA, Spring Security 6, Bean Validation |
| **Authentication** | Stateless JWT (`jjwt 0.12.6`, HMAC-SHA256), `BCryptPasswordEncoder(12)`, Role-Based Access Control |
| **Database** | MySQL 8.0 (`shopkart_db` auto-created & seeded on startup via `DataSeeder.java`) |
| **Frontend** | React 18, Vite 6, React Router 6, Axios (JWT interceptors), Lucide React Icons |

---

## 🏗️ Project Architecture

```text
E-Commerce-Platform/
├── backend/                          # Java Spring Boot + MySQL REST API
│   ├── pom.xml
│   ├── .env.example
│   ├── sql/schema.sql
│   └── src/
│       ├── main/java/com/shopkart/
│       │   ├── config/               # SecurityConfig, DataSeeder (8 categories, 28 products)
│       │   ├── controller/           # Auth, Product, Cart, Wishlist, Address, Order, Review, User, Contact, Admin
│       │   ├── dto/                  # Validated Java record DTOs
│       │   ├── entity/               # JPA Entities (User, Product, Category, Order, CartItem, Review, etc.)
│       │   ├── exception/            # GlobalExceptionHandler & custom exceptions
│       │   ├── repository/           # Parameterized Spring Data JPA repositories
│       │   ├── security/             # JwtService, JwtAuthenticationFilter, CurrentUser, EntryPoint/Handlers
│       │   └── service/              # Transactional business logic & server-side pricing
│       ├── main/resources/
│       │   └── application.properties
│       └── test/java/com/shopkart/
│           └── security/JwtServiceTest.java
│
├── frontend/                         # React + Vite Flipkart-Inspired SPA
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/client.js             # Axios instance with Bearer JWT & 401 handler
│       ├── context/                  # AuthContext, CartContext, WishlistContext, ToastContext
│       ├── components/               # Navbar (live search), Footer, HeroCarousel, ProductCard, ProtectedRoute
│       ├── pages/                    # LandingPage, HomePage, ProductsPage, ProductDetailPage, CartPage,
│       │                             # CheckoutPage, WishlistPage, OrdersPage, ProfilePage, Login/Register, AdminPage
│       └── utils/                    # INR formatting, interest & recently-viewed tracker
│
├── .gitignore
└── README.md
```

---

## 🚀 Key Features

### 1. Public Experience & Auth
- **Promotional Landing Page (`/`)**: Auto-sliding advertisement banners, category showcase cards, *Why ShopKart*, testimonials, and a MySQL-backed **Contact Us** form.
- **Modern Login & Registration**: Split-card responsive UI with inline validation, password visibility toggle, and a live **5-rule password strength meter** on registration.

### 2. Customer Shopping Experience
- **Live Search Autocomplete**: Debounced navbar search dropdown with product thumbnails, brand, category, and INR pricing.
- **Flipkart-Grade Catalog Filters**: Category, Brand, Min/Max Price + Quick Price Presets, Minimum Discount (`10%+` to `50%+`), Customer Rating, *ShopKart Assured Only*, *Exclude Out of Stock*, *Deals of the Day*, active filter chips, and 6 sort modes (including *Discount High to Low*).
- **Interest-Based Recommendations**: Interactive category interest pills + automatic learning from viewed products, powering **Recommended For Your Interests** and **Recently Viewed** sections.
- **Product Detail Page**: Multi-image gallery, highlights, specifications table, pincode delivery checker, available coupon offers, *Add to Cart*, *Buy Now*, *Wishlist*, and Verified Buyer reviews.
- **Cart & Checkout**: Quantity controls, *Save for Later* (moves to wishlist), server-verified coupon codes, address book management, and `UPI` / `CARD` / `NET_BANKING` / `COD` payment options.
- **My Orders**: Order search, status tabs (`ALL`, `ACTIVE`, `DELIVERED`, `CANCELLED`), visual progress tracker (`PLACED → CONFIRMED → PACKED → SHIPPED → DELIVERED`), *Buy Again*, and order cancellation with automatic stock restoration.

### 3. Admin Console (`/admin`)
- **Analytics Dashboard**: Total Revenue, Orders, Active Products, Low/Out-of-Stock Alerts, Registered Customers, Open Inquiries, and Order Status Breakdown bars.
- **Orders & Invoices**: Search/filter orders, inspect full invoice modal, and update order statuses (`CANCELLED` restores stock & marks paid orders `REFUNDED`).
- **Products & Categories**: Create/Edit products (highlights + dynamic key-value specifications), inline quick-stock updates, Activate/Archive toggle, and safe Category CRUD.
- **Users, Reviews & Inquiries**: Block/Unblock accounts, promote/demote roles (`USER` ↔ `ADMIN`) with self-lockout protection, delete reviews (auto-recalculates product rating), and resolve Contact Us inquiries.

---

## 🔐 Security Highlights

- **Password Hashing**: `BCryptPasswordEncoder` with cost factor `12`; password hashes are never returned in any DTO.
- **Stateless JWT Auth**: HMAC-SHA256 tokens (`SessionCreationPolicy.STATELESS`) with startup validation requiring ≥ 32-byte secret keys.
- **Privilege Escalation Prevention**: `/api/auth/register` always assigns `Role.USER`; `/api/admin/**` enforces `ROLE_ADMIN` via both `SecurityConfig` and `@PreAuthorize`.
- **IDOR Protection**: Every cart, wishlist, address, order, and review mutation verifies ownership against `CurrentUser`.
- **Server-Side Pricing & Stock**: Checkout ignores any client totals; prices, discounts, coupons, delivery charges, and stock deductions are computed transactionally on the server.
- **Hardened HTTP & Errors**: Strict CORS allowlist, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cache-Control`, Jakarta Bean Validation, and `GlobalExceptionHandler` (no stack traces leaked).

---

## 📡 Core API Endpoints

| Area | Endpoints | Access |
| :--- | :--- | :--- |
| **Health & Contact** | `GET /api/health`, `POST /api/contact` | Public |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| **Catalog** | `GET /api/categories`, `GET /api/products`, `GET /api/products/deals`, `GET /api/products/featured`, `GET /api/products/recommendations`, `GET /api/products/{id}` | Public |
| **Cart & Wishlist** | `GET/POST/PUT/DELETE /api/cart/**`, `GET/POST/DELETE /api/wishlist/**` | Authenticated |
| **Orders & Addresses** | `GET/POST /api/orders/**`, `POST /api/orders/buy-now`, `POST /api/orders/{id}/cancel`, `GET/POST/PUT/DELETE /api/addresses/**` | Authenticated |
| **Profile & Reviews** | `GET/PUT /api/users/me`, `PUT /api/users/me/password`, `POST /api/products/{id}/reviews`, `DELETE /api/reviews/{id}` | Authenticated |
| **Admin Console** | `/api/admin/stats`, `/api/admin/products/**`, `/api/admin/categories/**`, `/api/admin/orders/**`, `/api/admin/users/**`, `/api/admin/reviews/**`, `/api/admin/inquiries/**` | `ROLE_ADMIN` |

---

## 🛠️ Local Setup & Running

### Prerequisites
- **Java 21+** (tested with JDK 23) & **Maven 3.9+**
- **Node.js 18+** (tested with Node 22)
- **MySQL 8.0** running on `localhost:3306`

### 1. Start the Backend (`backend/`)
`shopkart_db`, all tables, and 28 sample products are created automatically on first run (`createDatabaseIfNotExist=true`).

**PowerShell:**
```powershell
cd backend
$env:JAVA_HOME="C:\Program Files\Java\jdk-23"   # if JAVA_HOME is not set
$env:DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```

**CMD:**
```cmd
cd backend
set JAVA_HOME=C:\Program Files\Java\jdk-23
set DB_PASSWORD=your_mysql_password
mvn spring-boot:run
```
> Backend runs at **`http://localhost:8080`** (Health check: `http://localhost:8080/api/health`).

### 2. Start the Frontend (`frontend/`)
In a second terminal:
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
> Frontend runs at **`http://localhost:5173`**.

---

## 🧪 Demo Accounts & Coupon Codes

### Demo Credentials (Auto-Seeded)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `rahul@shopkart.in` | `User@1234` |
| **Admin** | `admin@shopkart.in` | `Admin@1234` |

### Checkout Coupons
| Code | Discount | Minimum Order |
| :--- | :--- | :--- |
| `SAVE10` | 10% OFF (up to ₹2,000) | Any order |
| `SHOP500` | Flat ₹500 OFF | ₹2,999+ |
| `WELCOME100` | Flat ₹100 OFF | ₹499+ |

> **Production Note:** Before deploying beyond `localhost`, override `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD`, and `DEMO_USER_PASSWORD` via environment variables (see `backend/.env.example`).
