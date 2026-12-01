# Online Car Rental Backend - REST API Documentation

Built with Node.js, Express, MySQL 8.0 (`mysql2/promise`), and JWT Authentication.

---

## 1. Quick Setup & Run Commands

```bash
cd server

# 1. Install dependencies
npm install

# 2. Configure environment (copy and customize if needed)
cp .env.example .env

# 3. Initialize MySQL Database & Seed Data (Runs schema, triggers, views, and hashes)
npm run init-db

# 4. Start Development Server with hot reloading
npm run dev
# OR for standard production mode:
npm start
```

Default server URL: `http://localhost:5000`

---

## 2. Default Seed Accounts

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@carrental.com` | `Admin@123` | Full access (Fleet CRUD, all reservations, user audit, revenue analytics) |
| **Customer** | `alex.morgan@gmail.com` | `Customer@123` | Browse, filter, book, cancel own reservations, print receipts, write reviews |

---

## 3. REST API Endpoint Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register customer account (returns JWT token & user profile) |
| `POST` | `/api/auth/login` | Public | Login with email and password (returns JWT token) |
| `GET` | `/api/auth/me` | Customer/Admin | Fetch currently logged-in user details |
| `PUT` | `/api/auth/profile` | Customer/Admin | Update name, phone number, and address |

### Vehicle Fleet (`/api/cars`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cars` | Public | List cars with query filters (`category`, `search`, `min_price`, `max_price`, `transmission`, `fuel_type`, `seats`, `start_date`, `end_date`, `sort`) |
| `GET` | `/api/cars/categories` | Public | List vehicle categories with fleet counts |
| `GET` | `/api/cars/:id` | Public | Detailed vehicle specs, aggregate rating, reviews, and booked dates |
| `POST` | `/api/cars` | Admin | Add a new car to the fleet |
| `PUT` | `/api/cars/:id` | Admin | Update vehicle pricing, specs, or active status |
| `DELETE` | `/api/cars/:id` | Admin | Delete car (safeguarded: prevented if active bookings exist) |

### Reservations & Booking Flow (`/api/bookings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/bookings` | Customer | Create booking with transactional date-overlap check & mock payment |
| `GET` | `/api/bookings/my` | Customer | List customer's personal reservation history |
| `GET` | `/api/bookings/:id` | Customer/Admin | Detailed booking receipt with transaction ID and breakdown |
| `POST` | `/api/bookings/:id/cancel` | Customer/Admin | Cancel booking and trigger mock refund |
| `GET` | `/api/bookings` | Admin | List all platform reservations with filters |
| `PUT` | `/api/bookings/:id/status` | Admin | Update reservation status (`confirmed`, `completed`, `cancelled`) |

### Mock Payments (`/api/payments`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/payments/simulate` | Customer | Card checkout validator returning simulated transaction ID |
| `GET` | `/api/payments/booking/:id` | Customer/Admin | Retrieve payment audit record for a booking |

### Verified Reviews (`/api/reviews`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reviews/car/:carId` | Public | List verified customer reviews and ratings for a vehicle |
| `POST` | `/api/reviews` | Customer | Submit 1–5 star rating with text feedback |

### Admin Analytics (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin | Total revenue, active bookings, fleet count, monthly revenue view |
| `GET` | `/api/admin/users` | Admin | Complete user directory with booking counts |
