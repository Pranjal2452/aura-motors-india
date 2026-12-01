-- ============================================================================
-- ONLINE CAR RENTAL SYSTEM - DATABASE SCHEMA (3NF NORMALIZED)
-- Target RDBMS: MySQL 8.0+
-- Description: Complete schema with constraints, indexes, triggers for double-booking
--              prevention, and analytical views for reporting & viva demonstration.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `car_rental_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `car_rental_db`;

-- ----------------------------------------------------------------------------
-- Drop existing views and triggers if present (clean slate initialization)
-- ----------------------------------------------------------------------------
DROP VIEW IF EXISTS `v_monthly_revenue`;
DROP VIEW IF EXISTS `v_popular_cars`;
DROP VIEW IF EXISTS `v_booking_details`;
DROP VIEW IF EXISTS `v_car_catalog`;

DROP TRIGGER IF EXISTS `trg_prevent_double_booking_insert`;
DROP TRIGGER IF EXISTS `trg_prevent_double_booking_update`;
DROP PROCEDURE IF EXISTS `sp_check_car_availability`;

-- ----------------------------------------------------------------------------
-- Drop tables in reverse foreign-key dependency order
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `cars`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `users`;

-- ============================================================================
-- 1. USERS TABLE
-- Stores authenticated customers and administrative staff.
-- Passwords must be securely hashed using bcrypt before insertion.
-- ============================================================================
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(120) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  `phone` VARCHAR(20) DEFAULT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 2. CATEGORIES TABLE
-- Vehicle classifications (Sedan, SUV, Luxury, Electric, Compact).
-- Normalizes category metadata out of the cars table (2NF/3NF compliance).
-- ============================================================================
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL,
  `slug` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_name` (`name`),
  UNIQUE KEY `uq_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 3. CARS TABLE
-- Fleet inventory with vehicle specifications, pricing, and availability status.
-- ============================================================================
CREATE TABLE `cars` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` INT UNSIGNED NOT NULL,
  `make` VARCHAR(50) NOT NULL,
  `model` VARCHAR(50) NOT NULL,
  `year` SMALLINT UNSIGNED NOT NULL,
  `license_plate` VARCHAR(20) NOT NULL,
  `daily_rate` DECIMAL(10, 2) NOT NULL,
  `seats` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `transmission` ENUM('Automatic', 'Manual') NOT NULL DEFAULT 'Automatic',
  `fuel_type` ENUM('Petrol', 'Diesel', 'Electric', 'Hybrid') NOT NULL DEFAULT 'Petrol',
  `mileage_km` INT UNSIGNED NOT NULL DEFAULT 15000,
  `image_url` VARCHAR(500) NOT NULL,
  `features` JSON DEFAULT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cars_license_plate` (`license_plate`),
  INDEX `idx_cars_category` (`category_id`),
  INDEX `idx_cars_daily_rate` (`daily_rate`),
  INDEX `idx_cars_is_active` (`is_active`),
  INDEX `idx_cars_transmission` (`transmission`),
  INDEX `idx_cars_seats` (`seats`),
  CONSTRAINT `fk_cars_category`
    FOREIGN KEY (`category_id`)
    REFERENCES `categories` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `chk_cars_daily_rate` CHECK (`daily_rate` > 0),
  CONSTRAINT `chk_cars_year` CHECK (`year` >= 2000 AND `year` <= 2030)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 4. BOOKINGS TABLE
-- Rental reservations linking customers to cars with date boundaries and pricing.
-- ============================================================================
CREATE TABLE `bookings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_code` VARCHAR(24) NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `car_id` INT UNSIGNED NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `total_days` SMALLINT UNSIGNED NOT NULL,
  `daily_rate` DECIMAL(10, 2) NOT NULL,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('pending', 'confirmed', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `cancellation_reason` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_bookings_code` (`booking_code`),
  INDEX `idx_bookings_user` (`user_id`),
  INDEX `idx_bookings_car_dates` (`car_id`, `start_date`, `end_date`, `status`),
  INDEX `idx_bookings_status` (`status`),
  CONSTRAINT `fk_bookings_user`
    FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_bookings_car`
    FOREIGN KEY (`car_id`)
    REFERENCES `cars` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `chk_booking_dates` CHECK (`end_date` >= `start_date`),
  CONSTRAINT `chk_total_days` CHECK (`total_days` >= 1),
  CONSTRAINT `chk_total_amount` CHECK (`total_amount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 5. PAYMENTS TABLE
-- 1-to-1 relationship with confirmed/pending bookings.
-- Tracks payment status, mock gateway transaction reference, and timestamps.
-- ============================================================================
CREATE TABLE `payments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` INT UNSIGNED NOT NULL,
  `transaction_id` VARCHAR(60) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `payment_method` ENUM('Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Mock Gateway') NOT NULL DEFAULT 'Credit Card',
  `payment_status` ENUM('pending', 'completed', 'failed', 'refunded') NOT NULL DEFAULT 'completed',
  `card_last_four` VARCHAR(4) DEFAULT NULL,
  `payment_date` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payments_booking` (`booking_id`),
  UNIQUE KEY `uq_payments_transaction` (`transaction_id`),
  INDEX `idx_payments_status` (`payment_status`),
  CONSTRAINT `fk_payments_booking`
    FOREIGN KEY (`booking_id`)
    REFERENCES `bookings` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `chk_payment_amount` CHECK (`amount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 6. REVIEWS TABLE
-- Verified feedback & star ratings (1 to 5) submitted by customers.
-- Optional FK to booking ensures a customer reviews after an actual reservation.
-- ============================================================================
CREATE TABLE `reviews` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `car_id` INT UNSIGNED NOT NULL,
  `booking_id` INT UNSIGNED DEFAULT NULL,
  `rating` TINYINT UNSIGNED NOT NULL,
  `comment` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_reviews_car` (`car_id`),
  INDEX `idx_reviews_user` (`user_id`),
  CONSTRAINT `fk_reviews_user`
    FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_car`
    FOREIGN KEY (`car_id`)
    REFERENCES `cars` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_booking`
    FOREIGN KEY (`booking_id`)
    REFERENCES `bookings` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `chk_reviews_rating` CHECK (`rating` BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TRIGGERS: DOUBLE-BOOKING PREVENTION
-- Enforces date overlap checks directly at the database engine level.
-- Two date intervals [S1, E1] and [S2, E2] overlap iff:
--   S1 <= E2 AND E1 >= S2
-- ============================================================================

DELIMITER //

CREATE TRIGGER `trg_prevent_double_booking_insert`
BEFORE INSERT ON `bookings`
FOR EACH ROW
BEGIN
  DECLARE overlap_count INT DEFAULT 0;

  -- Only active bookings ('pending' or 'confirmed') trigger overlap constraints
  IF NEW.status IN ('pending', 'confirmed') THEN
    SELECT COUNT(*) INTO overlap_count
    FROM `bookings`
    WHERE `car_id` = NEW.car_id
      AND `status` IN ('pending', 'confirmed')
      AND (`start_date` <= NEW.end_date AND `end_date` >= NEW.start_date);

    IF overlap_count > 0 THEN
      SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Integrity Error: Car is already booked for the selected date range.';
    END IF;
  END IF;
END //

CREATE TRIGGER `trg_prevent_double_booking_update`
BEFORE UPDATE ON `bookings`
FOR EACH ROW
BEGIN
  DECLARE overlap_count INT DEFAULT 0;

  IF NEW.status IN ('pending', 'confirmed') THEN
    SELECT COUNT(*) INTO overlap_count
    FROM `bookings`
    WHERE `car_id` = NEW.car_id
      AND `id` != NEW.id
      AND `status` IN ('pending', 'confirmed')
      AND (`start_date` <= NEW.end_date AND `end_date` >= NEW.start_date);

    IF overlap_count > 0 THEN
      SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Integrity Error: Car is already booked for the selected date range.';
    END IF;
  END IF;
END //

DELIMITER ;

-- ============================================================================
-- ANALYTICAL VIEWS
-- Useful for backend API efficiency, admin reporting, and viva demonstrations.
-- ============================================================================

-- View 1: Complete Car Catalog with Category info, Aggregate Ratings, and Review Counts
CREATE OR REPLACE VIEW `v_car_catalog` AS
SELECT
  c.id,
  c.category_id,
  cat.name AS category_name,
  cat.slug AS category_slug,
  c.make,
  c.model,
  CONCAT(c.make, ' ', c.model) AS car_name,
  c.year,
  c.license_plate,
  c.daily_rate,
  c.seats,
  c.transmission,
  c.fuel_type,
  c.mileage_km,
  c.image_url,
  c.features,
  c.is_active,
  COALESCE(ROUND(AVG(r.rating), 1), 0.0) AS avg_rating,
  COUNT(r.id) AS total_reviews,
  c.created_at
FROM `cars` c
INNER JOIN `categories` cat ON c.category_id = cat.id
LEFT JOIN `reviews` r ON c.id = r.car_id
GROUP BY c.id, cat.name, cat.slug;

-- View 2: Complete Booking Details (Customer info, Car specs, and Payment status)
CREATE OR REPLACE VIEW `v_booking_details` AS
SELECT
  b.id AS booking_id,
  b.booking_code,
  b.user_id,
  u.full_name AS customer_name,
  u.email AS customer_email,
  u.phone AS customer_phone,
  b.car_id,
  CONCAT(c.make, ' ', c.model) AS car_name,
  cat.name AS category_name,
  c.license_plate,
  c.image_url AS car_image,
  b.start_date,
  b.end_date,
  b.total_days,
  b.daily_rate,
  b.total_amount,
  b.status AS booking_status,
  b.cancellation_reason,
  p.id AS payment_id,
  p.transaction_id,
  p.payment_status,
  p.payment_method,
  p.payment_date,
  b.created_at AS booked_at
FROM `bookings` b
INNER JOIN `users` u ON b.user_id = u.id
INNER JOIN `cars` c ON b.car_id = c.id
INNER JOIN `categories` cat ON c.category_id = cat.id
LEFT JOIN `payments` p ON b.id = p.booking_id;

-- View 3: Monthly Revenue & Booking Performance by Category
CREATE OR REPLACE VIEW `v_monthly_revenue` AS
SELECT
  DATE_FORMAT(b.start_date, '%Y-%m') AS booking_month,
  cat.name AS category_name,
  COUNT(b.id) AS total_bookings,
  SUM(CASE WHEN b.status IN ('confirmed', 'completed') THEN 1 ELSE 0 END) AS successful_bookings,
  SUM(CASE WHEN b.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_bookings,
  COALESCE(SUM(CASE WHEN p.payment_status = 'completed' THEN p.amount ELSE 0 END), 0.00) AS total_revenue,
  ROUND(AVG(b.total_days), 1) AS avg_rental_days
FROM `bookings` b
INNER JOIN `cars` c ON b.car_id = c.id
INNER JOIN `categories` cat ON c.category_id = cat.id
LEFT JOIN `payments` p ON b.id = p.booking_id
GROUP BY DATE_FORMAT(b.start_date, '%Y-%m'), cat.name
ORDER BY booking_month DESC, total_revenue DESC;

-- View 4: Popular Fleet Ranking (Most booked cars and satisfaction)
CREATE OR REPLACE VIEW `v_popular_cars` AS
SELECT
  c.id AS car_id,
  CONCAT(c.make, ' ', c.model) AS car_name,
  cat.name AS category_name,
  c.daily_rate,
  COUNT(b.id) AS total_reservations,
  COALESCE(SUM(b.total_days), 0) AS total_days_rented,
  COALESCE(SUM(CASE WHEN b.status IN ('confirmed', 'completed') THEN b.total_amount ELSE 0 END), 0) AS total_revenue_generated,
  COALESCE(ROUND(AVG(r.rating), 1), 0.0) AS avg_rating
FROM `cars` c
INNER JOIN `categories` cat ON c.category_id = cat.id
LEFT JOIN `bookings` b ON c.id = b.car_id
LEFT JOIN `reviews` r ON c.id = r.car_id
GROUP BY c.id, cat.name
ORDER BY total_reservations DESC, total_revenue_generated DESC;

-- ============================================================================
-- STORED PROCEDURE: Check Car Availability for a Given Date Range
-- In addition to trigger, this allows client/API to check without attempting insert.
-- ============================================================================
DELIMITER //

CREATE PROCEDURE `sp_check_car_availability`(
  IN p_car_id INT UNSIGNED,
  IN p_start_date DATE,
  IN p_end_date DATE,
  OUT p_is_available BOOLEAN
)
BEGIN
  DECLARE v_conflict_count INT DEFAULT 0;

  SELECT COUNT(*) INTO v_conflict_count
  FROM `bookings`
  WHERE `car_id` = p_car_id
    AND `status` IN ('pending', 'confirmed')
    AND (`start_date` <= p_end_date AND `end_date` >= p_start_date);

  IF v_conflict_count = 0 THEN
    SET p_is_available = TRUE;
  ELSE
    SET p_is_available = FALSE;
  END IF;
END //

DELIMITER ;
