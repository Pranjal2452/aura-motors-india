# Database Documentation & Schema Architecture

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "places"
    USERS ||--o{ REVIEWS : "writes"
    CATEGORIES ||--|{ CARS : "classifies"
    CARS ||--o{ BOOKINGS : "is reserved in"
    CARS ||--o{ REVIEWS : "receives"
    BOOKINGS ||--o| PAYMENTS : "generates"
    BOOKINGS ||--o| REVIEWS : "qualifies"

    USERS {
        int id PK
        string full_name
        string email UK
        string password_hash
        enum role "customer | admin"
        string phone
        string address
        timestamp created_at
        timestamp updated_at
    }

    CATEGORIES {
        int id PK
        string name UK
        string slug UK
        string description
        timestamp created_at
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
        enum transmission "Automatic | Manual"
        enum fuel_type "Petrol | Diesel | Electric | Hybrid"
        int mileage_km
        string image_url
        json features
        boolean is_active
        timestamp created_at
        timestamp updated_at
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
        enum status "pending | confirmed | completed | cancelled"
        string cancellation_reason
        timestamp created_at
        timestamp updated_at
    }

    PAYMENTS {
        int id PK
        int booking_id FK,UK
        string transaction_id UK
        decimal amount
        enum payment_method "Credit Card | Debit Card | UPI | Net Banking | Mock Gateway"
        enum payment_status "pending | completed | failed | refunded"
        string card_last_four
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

---

## 2. Normalization Analysis (3NF Compliance)

| Form | Requirement | How It Is Satisfied In This Schema |
| :--- | :--- | :--- |
| **1NF** (First Normal Form) | All attributes are atomic; unique primary key for every entity; no repeating attribute groups. | Every entity has a single surrogate integer PK (`id`). Attributes like `license_plate`, `email`, and `booking_code` have strict scalar data types. JSON attributes (like car equipment tags) are metadata enhancements while core relational fields remain strictly atomic. |
| **2NF** (Second Normal Form) | Meets 1NF, and no non-key attribute is partially dependent on any candidate key (full functional dependency). | All primary keys are single-column identifiers (`id`). Therefore, partial key dependency is mathematically impossible. |
| **3NF** (Third Normal Form) | Meets 2NF, and no non-key attribute is transitively dependent on the primary key (no $X \rightarrow Y \rightarrow Z$ dependencies). | 1. Vehicle category data (`name`, `slug`, `description`) is factored out into `categories` instead of duplicating text within `cars`.<br>2. User contact details reside purely in `users` and are referenced via `user_id` in `bookings`.<br>3. Payment details reside in `payments` referencing `booking_id`. |

---

## 3. Double-Booking Prevention Mechanism

Double-booking occurs when two reservations for the same vehicle overlap in time.

Two continuous time intervals $[S_1, E_1]$ and $[S_2, E_2]$ overlap if and only if:
$$\text{Overlap} \iff (S_1 \le E_2) \land (E_1 \ge S_2)$$

### Multi-Layer Defense:
1. **Database Engine Triggers:**
   - `trg_prevent_double_booking_insert`
   - `trg_prevent_double_booking_update`
   When any transaction tries to insert or update an active reservation (`pending` or `confirmed`), the trigger checks for conflicting overlapping dates for that `car_id`. If found, it raises SQL state `'45000'` with an explicit error message, aborting the write.
2. **Backend Concurrency Protection:**
   - The Node/Express API runs a parameterized query inside a transactional check (`SELECT ... FOR UPDATE` or atomic validation) before confirming any booking.
3. **Stored Procedure & Analytical Views:**
   - `sp_check_car_availability` allows zero-error pre-flight checks.
   - Catalog queries filter out any car where an overlapping active booking exists.

---

## 4. How to Execute in MySQL

```bash
# 1. Login to MySQL and run schema
mysql -u root -p < database/schema.sql

# 2. Populate realistic seed data (16 cars, categories, test users, reviews)
mysql -u root -p < database/seed.sql

# 3. Test analytical demonstration queries
mysql -u root -p < database/queries.sql
```
