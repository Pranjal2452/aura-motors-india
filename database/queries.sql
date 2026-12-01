-- ============================================================================
-- ONLINE CAR RENTAL SYSTEM - DEMONSTRATION & VIVA QUERIES
-- Target RDBMS: MySQL 8.0+
-- Description: Key analytical queries, date-overlap collision checks,
--              and view outputs for demonstration and viva assessment.
-- ============================================================================

USE `car_rental_db`;

-- ----------------------------------------------------------------------------
-- QUERY 1: Filter Available Cars for a Specific Date Range
-- Demonstrates non-overlapping logic: A car is available if it has NO
-- bookings with status IN ('pending', 'confirmed') whose date window overlaps
-- [start_date, end_date].
-- Parameter: :requested_start = '2026-10-20', :requested_end = '2026-10-22'
-- ----------------------------------------------------------------------------
SELECT 
  c.id,
  CONCAT(c.make, ' ', c.model) AS car_name,
  cat.name AS category,
  c.daily_rate,
  c.transmission,
  c.fuel_type,
  c.seats,
  COALESCE(ROUND(AVG(r.rating), 1), 0.0) AS avg_rating
FROM `cars` c
INNER JOIN `categories` cat ON c.category_id = cat.id
LEFT JOIN `reviews` r ON c.id = r.car_id
WHERE c.is_active = TRUE
  AND c.id NOT IN (
    SELECT DISTINCT b.car_id
    FROM `bookings` b
    WHERE b.status IN ('pending', 'confirmed')
      AND (b.start_date <= '2026-10-22' AND b.end_date >= '2026-10-20')
  )
GROUP BY c.id, cat.name
ORDER BY c.daily_rate ASC;

-- ----------------------------------------------------------------------------
-- QUERY 2: Monthly Revenue & Performance Report
-- Aggregates completed booking revenue and rental counts grouped by month
-- ----------------------------------------------------------------------------
SELECT 
  DATE_FORMAT(b.start_date, '%Y-%m') AS `month`,
  COUNT(b.id) AS `total_bookings`,
  SUM(CASE WHEN b.status IN ('confirmed', 'completed') THEN 1 ELSE 0 END) AS `confirmed_bookings`,
  SUM(CASE WHEN b.status = 'cancelled' THEN 1 ELSE 0 END) AS `cancelled_bookings`,
  ROUND(SUM(CASE WHEN p.payment_status = 'completed' THEN p.amount ELSE 0 END), 2) AS `total_revenue`,
  ROUND(AVG(b.total_days), 1) AS `avg_rental_duration_days`
FROM `bookings` b
LEFT JOIN `payments` p ON b.id = p.booking_id
GROUP BY DATE_FORMAT(b.start_date, '%Y-%m')
ORDER BY `month` DESC;

-- ----------------------------------------------------------------------------
-- QUERY 3: Customer Booking History & Payment Audit
-- Detailed audit trail for user dashboard / admin investigation
-- Parameter: :user_id = 2 (Alex Morgan)
-- ----------------------------------------------------------------------------
SELECT 
  b.booking_code,
  CONCAT(c.make, ' ', c.model) AS car_rented,
  b.start_date,
  b.end_date,
  b.total_days,
  b.total_amount,
  b.status AS booking_status,
  COALESCE(p.transaction_id, 'N/A') AS transaction_id,
  COALESCE(p.payment_status, 'Unpaid') AS payment_status,
  COALESCE(p.payment_method, 'N/A') AS payment_method
FROM `bookings` b
INNER JOIN `cars` c ON b.car_id = c.id
LEFT JOIN `payments` p ON b.id = p.booking_id
WHERE b.user_id = 2
ORDER BY b.start_date DESC;

-- ----------------------------------------------------------------------------
-- QUERY 4: Fleet Utilization & Top Revenue Generating Vehicles
-- Demonstrates joins, aggregations, and business KPI tracking
-- ----------------------------------------------------------------------------
SELECT 
  c.id,
  CONCAT(c.make, ' ', c.model) AS vehicle,
  cat.name AS category,
  c.daily_rate,
  COUNT(b.id) AS total_times_booked,
  COALESCE(SUM(b.total_days), 0) AS total_days_on_road,
  COALESCE(SUM(CASE WHEN b.status IN ('confirmed', 'completed') THEN b.total_amount ELSE 0 END), 0.00) AS gross_revenue
FROM `cars` c
INNER JOIN `categories` cat ON c.category_id = cat.id
LEFT JOIN `bookings` b ON c.id = b.car_id
GROUP BY c.id, cat.name
ORDER BY gross_revenue DESC, total_times_booked DESC;

-- ----------------------------------------------------------------------------
-- QUERY 5: Date Overlap Conflict Detection Test
-- Returns > 0 if a collision exists for Car #12 between 2026-10-21 and 2026-10-24
-- (Car #12 already has a confirmed booking from 2026-10-20 to 2026-10-22)
-- ----------------------------------------------------------------------------
SELECT 
  id AS conflicting_booking_id,
  booking_code,
  start_date,
  end_date,
  status
FROM `bookings`
WHERE car_id = 12
  AND status IN ('pending', 'confirmed')
  AND (start_date <= '2026-10-24' AND end_date >= '2026-10-21');
