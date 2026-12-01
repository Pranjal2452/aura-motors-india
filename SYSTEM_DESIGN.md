# System Design Document: AURA Motors India (Online Car Rental System)

## 1. Executive Summary & Project Scope

**AURA Motors India** is an enterprise-grade, full-stack car rental web application tailored for the Indian self-drive automobile market. The platform offers a realistic catalog of 16 iconic vehicles (featuring authentic Indian 4x4s, electric vehicles, executive sedans, and luxury saloons) with Indian Rupee (₹) pricing, Indian registration numbers, realistic telemetry, interactive 3D WebGL car inspection, engine sound synthesis, transparent GST invoicing, and UPI payment simulation.

The system is architected following the **Three-Tier Architecture pattern** (Client Presentation, REST Application Layer, and Relational Database) augmented with a **Zero-Downtime Dual-Mode Data Access Layer** that guarantees full offline resilience and graceful degradation under network partitioning.

---

## 2. High-Level System Architecture

```mermaid
flowchart TD
    subgraph ClientTier ["1. Client Tier (Browser / React 18)"]
        UI["User Interface (Vite + Tailwind CSS)"]
        Canvas3D["3D WebGL Showroom (Three.js)"]
        AudioLab["Engine Audio Synthesizer (Web Audio API)"]
        Reel["Horizontal Momentum Reel (RAF Physics)"]
        AuthCtx["Auth & Session Context (JWT in LocalStorage)"]
        ClientFallback["Client-Side Fallback Engine (Local Storage DB)"]
    end

    subgraph GatewayTier ["2. Application / API Gateway Tier (Node.js & Express)"]
        Proxy["Reverse Proxy / CORS / Helmet"]
        AuthMW["JWT Auth & RBAC Middleware"]
        CarRouter["Car Catalog & Filter Controller"]
        BookingRouter["Transaction & Booking Controller"]
        PaymentRouter["UPI & Payment Verification Controller"]
        ReviewRouter["Review & Rating Controller"]
        AdminRouter["Admin Management Controller"]
    end

    subgraph DataTier ["3. Persistence & Storage Tier"]
        MySQLPool["MySQL 8.0 Connection Pool"]
        DBStore[("Normalized Relational DB (3NF)")]
        InMemoryStore[("In-Memory Mock Fallback Store")]
        StaticCDN["Local Static CDN (/cars/ Asset Server)"]
    end

    UI --> Proxy
    Proxy --> AuthMW
    AuthMW --> CarRouter
    AuthMW --> BookingRouter
    AuthMW --> PaymentRouter
    AuthMW --> ReviewRouter
    AuthMW --> AdminRouter

    CarRouter --> MySQLPool
    BookingRouter --> MySQLPool
    PaymentRouter --> MySQLPool
    ReviewRouter --> MySQLPool
    AdminRouter --> MySQLPool

    MySQLPool -.->|On DB Connection Error| InMemoryStore
    MySQLPool -->|Primary| DBStore
    UI -.->|On Network/Proxy Partition| ClientFallback
    UI --> StaticCDN
```

---

## 3. Database Architecture & Entity-Relationship Model (3NF)

The database follows **Third Normal Form (3NF)** rules to eliminate redundancy, avoid update anomalies, and enforce ACID guarantees for vehicle scheduling.

### 3.1 Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "places"
    USERS ||--o{ REVIEWS : "writes"
    CATEGORIES ||--o{ CARS : "classifies"
    CARS ||--o{ BOOKINGS : "reserved_in"
    CARS ||--o{ REVIEWS : "receives"
    BOOKINGS ||--|| PAYMENTS : "generates"

    USERS {
        int id PK
        string full_name
        string email UK
        string password_hash
        enum role "admin, customer"
        string phone
        string address
        timestamp created_at
    }

    CATEGORIES {
        int id PK
        string name
        string slug UK
        string description
    }

    CARS {
        int id PK
        int category_id FK
        string make
        string model
        int year
        string license_plate UK
        decimal daily_rate
        int seats
        enum transmission "Automatic, Manual"
        enum fuel_type "Petrol, Diesel, Electric, Hybrid"
        int mileage_km
        string image_url
        json features
        boolean is_active
        timestamp created_at
    }

    BOOKINGS {
        int id PK
        string booking_code UK
        int user_id FK
        int car_id FK
        date start_date
        date end_date
        int total_days
        decimal daily_rate
        decimal total_amount
        enum status "pending, confirmed, completed, cancelled"
        string cancellation_reason
        timestamp created_at
    }

    PAYMENTS {
        int id PK
        int booking_id FK, UK
        decimal amount
        enum payment_method "UPI, Credit Card, Debit Card, Net Banking"
        string transaction_id UK
        enum status "pending, completed, failed, refunded"
        timestamp payment_date
    }

    REVIEWS {
        int id PK
        int user_id FK
        int car_id FK
        int booking_id FK
        int rating "1 to 5"
        text comment
        timestamp created_at
    }
```

### 3.2 Double-Booking Prevention & Date Overlap Constraint

To prevent the classic double-booking problem where two concurrent users attempt to book the same vehicle for overlapping dates, the system enforces a strict date overlap condition at both the SQL query level and database transaction level:

$$\text{Overlap Condition: } (\text{Requested Start Date} \le \text{Existing End Date}) \land (\text{Requested End Date} \ge \text{Existing Start Date})$$

In SQL:
```sql
SELECT id FROM bookings
WHERE car_id = ?
  AND status IN ('confirmed', 'pending')
  AND start_date <= ?
  AND end_date >= ?
FOR UPDATE;
```
Using `FOR UPDATE` (pessimistic row locking in InnoDB) ensures serialized execution during concurrent checkouts.

---

## 4. Key Sequence Workflows

### 4.1 Authentication & Role-Based Access Control (RBAC)

```mermaid
sequenceDiagram
    autonumber
    actor User as Driver / Admin
    participant Client as React Client (AuthContext)
    participant Server as Express Server (/api/auth)
    participant DB as MySQL / In-Memory Store

    User->>Client: Enters credentials (email, password)
    Client->>Server: POST /api/auth/login { email, password }
    Server->>DB: Query user by email
    DB-->>Server: Return user row & bcrypt password_hash
    Server->>Server: bcrypt.compare(password, password_hash)
    alt Password Invalid
        Server-->>Client: 401 Unauthorized { error: "Invalid credentials" }
        Client-->>User: Display error notification
    else Password Valid
        Server->>Server: Generate JWT (userId, role, expiry: 24h)
        Server-->>Client: 200 OK { token, user: { id, name, role } }
        Client->>Client: Store JWT in localStorage ('aura_auth_token')
        Client-->>User: Update HUD to "DRIVER (Name)" or unlock "ADMIN PANEL"
    end
```

### 4.2 End-to-End Car Reservation & UPI Payment Flow

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer
    participant Reel as Showroom / Catalog
    participant Modal as BookingModal
    participant API as Booking Controller
    participant Lock as Concurrency Check
    participant Invoice as Invoice Modal

    Customer->>Reel: Selects car (e.g. Mahindra Thar 4x4)
    Reel->>Modal: Open with selected vehicle & rates
    Customer->>Modal: Selects dates (start: D1, end: D2, UPI VPA)
    Modal->>Modal: Computes (D2 - D1) * daily_rate + GST (18%)
    Customer->>Modal: Clicks "Confirm & Pay via UPI"
    Modal->>API: POST /api/bookings { car_id, start_date, end_date, payment_method }
    API->>Lock: Verify no overlapping confirmed bookings
    alt Overlap Detected
        Lock-->>API: Conflict found
        API-->>Modal: 409 Conflict { error: "Vehicle already reserved for these dates" }
        Modal-->>Customer: Highlight dates & suggest alternatives
    else Slot Available
        Lock-->>API: Slot Clear
        API->>API: Generate unique booking_code (CRB-IND-XXXX)
        API->>API: Process simulated UPI transaction (UPI-HDFC-XXXX)
        API-->>Modal: 201 Created { booking_code, status: "confirmed", invoice }
        Modal->>Invoice: Render printable GST tax invoice
        Invoice-->>Customer: Display Booking Reference & Download PDF button
    end
```

---

## 5. Component Hierarchy & Module Breakdown

### 5.1 Frontend (React 18 Single-Page Application)

| Component | File Path | Architectural Responsibility |
|---|---|---|
| **App Root** | [`client/src/App.jsx`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/App.jsx) | Global state provider, view router (`home`, `catalog`, `car-details`, `dashboard`, `admin`, `showroom`), modal mounting. |
| **Navbar** | [`client/src/components/Navbar.jsx`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/components/Navbar.jsx) | Responsive cyber-HUD navigation, role badge display, quick login modal trigger. |
| **HomePage** | [`client/src/pages/HomePage.jsx`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/pages/HomePage.jsx) | Composite editorial experience containing the horizontal inventory reel, 3D WebGL showroom, hub locator, and segment highlights. |
| **Inventory Reel** | [`client/src/components/JesperInventoryReel.jsx`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/components/JesperInventoryReel.jsx) | Horizontal car reel with edge-hover glide using `requestAnimationFrame`, card expansion, and full-grid toggle. |
| **3D Stage** | [`client/src/components/Hero3DCanvas.jsx`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/components/Hero3DCanvas.jsx) | Three.js particle system, concentric hologram platform, 360° mouse-drag orbit physics, and Web Audio API engine rev synthesizer. |
| **Detail Modal** | [`client/src/components/JesperCarDetailModal.jsx`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/components/JesperCarDetailModal.jsx) | Narrative vehicle inspector, specifications matrix, interactive color swatches, and live price calculator. |
| **Booking Modal** | [`client/src/components/BookingModal.jsx`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/components/BookingModal.jsx) | Date validation, simulated UPI QR generator, card processing form, and instant confirmation. |
| **Tax Invoice** | [`client/src/components/InvoiceModal.jsx`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/components/InvoiceModal.jsx) | Formal GST invoice with hirer details, vehicle specs, RTO registration, and `@media print` layout. |
| **API Client** | [`client/src/services/api.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/services/api.js) | Centralized fetch client with automatic token attachment, error interception, and client-side database emulator. |

### 5.2 Backend (Node.js & Express REST API)

| Module | File Path | Architectural Responsibility |
|---|---|---|
| **Server Root** | [`server/server.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/server/server.js) | Server bootstrapping, CORS, Morgan logging, `/cars` static asset routing, and error middlewares. |
| **Database Pool** | [`server/config/db.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/server/config/db.js) | MySQL connection pooling, auto-fallback to high-fidelity in-memory store when database is offline. |
| **Auth Routes** | [`server/routes/authRoutes.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/server/routes/authRoutes.js) | User registration, login, JWT issuance, profile retrieval (`/api/auth/*`). |
| **Car Routes** | [`server/routes/carRoutes.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/server/routes/carRoutes.js) | Vehicle catalog search, multi-factor filtering, category aggregations, review fetching (`/api/cars/*`). |
| **Booking Routes**| [`server/routes/bookingRoutes.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/server/routes/bookingRoutes.js) | Reservation creation, concurrency checks, cancellation, user trip history (`/api/bookings/*`). |
| **Admin Routes** | [`server/routes/adminRoutes.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/server/routes/adminRoutes.js) | Fleet CRUD operations, reservation status overrides, system metrics (`/api/admin/*`). |

---

## 6. REST API Endpoints Specification

| Method | Endpoint | Auth | Purpose | Request Body / Parameters | Response Status |
|---|---|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new customer | `{ full_name, email, password, phone }` | `201 Created` |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT | `{ email, password }` | `200 OK` |
| `GET` | `/api/auth/me` | User | Get current profile | Header: `Bearer <token>` | `200 OK` |
| `GET` | `/api/cars` | Public | List fleet with query filters | Query: `category`, `transmission`, `max_price`, `seats`, `sort` | `200 OK` |
| `GET` | `/api/cars/categories` | Public | Fetch all vehicle segments | None | `200 OK` |
| `GET` | `/api/cars/:id` | Public | Vehicle detail, specs & reviews | Param: `id` | `200 OK` |
| `POST` | `/api/bookings` | User | Create car reservation | `{ car_id, start_date, end_date, payment_method }` | `201 Created` |
| `GET` | `/api/bookings/my` | User | Get logged-in user's trips | Header: `Bearer <token>` | `200 OK` |
| `PUT` | `/api/bookings/:id/cancel`| User | Cancel trip & trigger refund | `{ reason }` | `200 OK` |
| `POST` | `/api/reviews` | User | Submit rating & review | `{ car_id, booking_id, rating, comment }` | `201 Created` |
| `GET` | `/api/admin/dashboard`| Admin | High-level fleet metrics | Header: `Bearer <token>` | `200 OK` |
| `POST` | `/api/admin/cars` | Admin | Add new car to fleet | `{ make, model, year, license_plate, daily_rate, ... }` | `201 Created` |
| `PUT` | `/api/admin/cars/:id` | Admin | Edit car rates & status | `{ daily_rate, is_active, ... }` | `200 OK` |
| `DELETE`| `/api/admin/cars/:id`| Admin | Delete or deactivate car | Param: `id` | `200 OK` |

---

## 7. Security, Resiliency & Non-Functional Architecture

### 7.1 Security Architecture
1. **Parameterized Queries**: All database queries use prepared statements (`mysql2` `?` placeholders) preventing SQL Injection (SQLi) attacks.
2. **Password Cryptography**: Passwords are never stored in plaintext; salted and hashed via `bcrypt` (work factor 10).
3. **Stateless JWT Authorization**: Tokens signed with HMAC-SHA256 (`JWT_SECRET`), valid for 24 hours, passed via `Authorization: Bearer <token>`.
4. **Referer Leakage Protection**: Added `<meta name="referrer" content="no-referrer" />` and `referrerPolicy="no-referrer"` to eliminate referer leakage and avoid 403 Forbidden hotlink blocks.
5. **Role-Based Access Control**: Express middleware checks `req.user.role === 'admin'` before allowing destructive fleet operations.

### 7.2 Zero-Downtime Offline Resilience Architecture
The application implements a **two-stage fallback defense**:
- **Backend Tier Fallback**: If the native MySQL server is offline or unreachable, [`server/config/db.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/server/config/db.js) transparently shifts queries to a thread-safe **In-Memory Store** populated with all 16 Indian cars.
- **Client Tier Fallback**: If the Express backend server or network connection drops, [`client/src/services/api.js`](file:///Users/daksh/Documents/antigravity/calm-bohr/client/src/services/api.js) automatically catches the network exception and executes queries against a **Local Client Emulator** synchronized with browser `localStorage`.
- **Result**: The application never displays a blank screen or broken state during live college project demonstrations.

---

## 8. Deployment & Infrastructure Architecture

```mermaid
flowchart LR
    Browser["User Browser"] -->|Port 5173| ViteDev["Vite Dev Server (HMR & Static Assets)"]
    ViteDev -->|Proxy /api| Express["Express REST Server (Port 5000)"]
    Express -->|Static /cars| LocalCDN["client/public/cars/ (Local Storage)"]
    Express -->|TCP 3306| MySQLDB[("MySQL Database")]
```

- **Frontend Build**: Vite production bundler compiles React JSX into minified ES modules and chunked CSS (`dist/assets/`).
- **Static Assets**: All 16 car photos are stored in `client/public/cars/` as high-definition local assets, guaranteeing zero latency and immunity to third-party image host outages.
- **Environment Parity**: Configurations managed via `.env` files with fallback defaults.
