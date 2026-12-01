-- ============================================================================
-- ONLINE CAR RENTAL SYSTEM - SEED DATA (INDIAN FLEET & REALISTIC DATA)
-- Description: Realistic Indian fleet (Thar, Fortuner, Nexon EV, Creta, XUV700,
--              Scorpio-N, City, Verna, Swift, etc.) with INR daily rates,
--              Indian registration plates, and verified reviews.
-- ============================================================================

USE `car_rental_db`;

-- ----------------------------------------------------------------------------
-- 1. SEED CATEGORIES (5 Core Segments)
-- ----------------------------------------------------------------------------
INSERT INTO `categories` (`id`, `name`, `slug`, `description`) VALUES
(1, 'Sedan', 'sedan', 'Refined executive cruisers with plush cabin comfort, ideal for intercity highway commutes and corporate trips.'),
(2, 'SUV & 4x4', 'suv', 'Commanding Indian SUVs and true 4x4 off-roaders built for mountain trails, monsoon terrains, and family road trips.'),
(3, 'Electric (EV)', 'electric', 'Zero-emission smart EVs with instant torque, connected car tech, and fast-charging capability across major Indian cities.'),
(4, 'Luxury Executive', 'luxury', 'Prestige German and European luxury saloons equipped with panoramic roofs, ambient lighting, and superior isolation.'),
(5, 'Hatchback / City', 'compact', 'Nimble, fuel-efficient hatchbacks engineered for agile urban traffic and effortless mall/market parking.')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- ----------------------------------------------------------------------------
-- 2. SEED USERS (1 Admin + 4 Indian Customers)
-- Default Admin:    admin@carrental.com / Admin@123
-- Default Customer: aarav.sharma@gmail.com / Customer@123
-- ----------------------------------------------------------------------------
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `role`, `phone`, `address`) VALUES
(1, 'System Administrator', 'admin@carrental.com', '$2a$10$EYRlLeHPhtbDVI896A1vv.a3K3oq3zwx6FahIlau.9TvQxgdpzBx6', 'admin', '+91 98200 00100', 'Bandra-Kurla Complex (BKC), Mumbai, Maharashtra'),
(2, 'Aarav Sharma', 'aarav.sharma@gmail.com', '$2a$10$qJlzdI.YUukcPG3bgDriQuMhRhhijdxn0GWl/rxaqiOKcRDmtnQI6', 'customer', '+91 98201 12345', 'Indiranagar 100ft Road, Bengaluru, Karnataka'),
(3, 'Priya Patel', 'priya.patel@gmail.com', '$2a$10$qJlzdI.YUukcPG3bgDriQuMhRhhijdxn0GWl/rxaqiOKcRDmtnQI6', 'customer', '+91 98450 67890', 'Vasant Kunj Sector C, New Delhi, Delhi'),
(4, 'Rohan Mehta', 'rohan.mehta@gmail.com', '$2a$10$qJlzdI.YUukcPG3bgDriQuMhRhhijdxn0GWl/rxaqiOKcRDmtnQI6', 'customer', '+91 99102 34567', 'Koregaon Park, Pune, Maharashtra'),
(5, 'Ananya Iyer', 'ananya.iyer@gmail.com', '$2a$10$qJlzdI.YUukcPG3bgDriQuMhRhhijdxn0GWl/rxaqiOKcRDmtnQI6', 'customer', '+91 97410 98765', 'Jubilee Hills Road No. 36, Hyderabad, Telangana')
ON DUPLICATE KEY UPDATE `email`=VALUES(`email`);

-- ----------------------------------------------------------------------------
-- 3. SEED INDIAN CARS (16 Realistic Indian Vehicles with INR Pricing)
-- ----------------------------------------------------------------------------
INSERT INTO `cars` (`id`, `category_id`, `make`, `model`, `year`, `license_plate`, `daily_rate`, `seats`, `transmission`, `fuel_type`, `mileage_km`, `image_url`, `features`, `is_active`) VALUES
(1, 2, 'Mahindra', 'Thar 4x4 Hardtop LX', 2024, 'MH 02 TH 4444', 3800.00, 4, 'Automatic', 'Diesel', 11500,
 '/cars/thar.jpg',
 '["Shift-on-the-Fly 4WD", "Convertible Hardtop", "226mm Ground Clearance", "All-Terrain Tyres", "Roll Cage Construction"]', TRUE),

(2, 2, 'Toyota', 'Fortuner Legender 4x4', 2024, 'DL 01 FL 9999', 6500.00, 7, 'Automatic', 'Diesel', 19800,
 '/cars/fortuner.jpg',
 '["Quad-LED Headlamps", "Wireless Charging", "Dual Tone Black Roof", "Sequential Turn Indicators", "JBL 11-Speaker Audio"]', TRUE),

(3, 3, 'Tata', 'Nexon.ev Empowered+', 2024, 'KA 03 EV 1001', 2600.00, 5, 'Automatic', 'Electric', 8400,
 '/cars/nexon.png',
 '["465km Long Range", "V2L & V2V Charging", "12.3-inch Cinematic Display", "Ventilated Front Seats", "Arcade.ev App Suite"]', TRUE),

(4, 2, 'Mahindra', 'XUV700 AX7 Luxury Pack', 2024, 'MH 12 XU 7777', 4200.00, 7, 'Automatic', 'Diesel', 16000,
 '/cars/xuv700.png',
 '["Skyroof Panoramic Glass", "Dual 10.25-inch Screens", "ADAS Level 2 Autonomous", "Sony 3D Sound 12-Speakers", "Flush Smart Door Handles"]', TRUE),

(5, 2, 'Hyundai', 'Creta SX(O) Turbo', 2024, 'KA 05 CR 2024', 2800.00, 5, 'Automatic', 'Petrol', 12300,
 '/cars/creta.png',
 '["Panoramic Sunroof", "Hyundai SmartSense ADAS", "Bose Premium 8-Speaker Audio", "Drive Mode Select", "Ventilated Leather Seats"]', TRUE),

(6, 2, 'Mahindra', 'Scorpio-N Z8 L 4xPLOR', 2023, 'HR 26 SC 5000', 3600.00, 7, 'Automatic', 'Diesel', 21000,
 '/cars/scorpio.jpg',
 '["4XPLOR Intelligent Terrain Mode", "R18 Diamond Cut Alloys", "Dual Zone FATC", "Sony 3D Immersive Audio", "Coffee Black Leatherette"]', TRUE),

(7, 2, 'Tata', 'Harrier Fearless+ Dark', 2024, 'UP 16 HR 8080', 3400.00, 5, 'Automatic', 'Diesel', 9500,
 '/cars/harrier.jpg',
 '["Oberon Black Signature Paint", "Persona Themed Interior", "Paddle Shifters", "Voice Assisted Sunroof", "360-Degree Surround Camera"]', TRUE),

(8, 1, 'Honda', 'City ZX e:HEV Hybrid', 2023, 'DL 04 HC 2233', 2200.00, 5, 'Automatic', 'Hybrid', 17800,
 '/cars/city.jpg',
 '["e:HEV Strong Hybrid 27km/l", "Honda Sensing ADAS", "LaneWatch Camera", "Electric Sunroof", "Walk Away Auto Lock"]', TRUE),

(9, 1, 'Hyundai', 'Verna SX(O) 1.5 Turbo DCT', 2024, 'MH 01 VR 9090', 2500.00, 5, 'Automatic', 'Petrol', 10500,
 '/cars/verna.png',
 '["160PS Fastback Turbo", "Horizon LED Lightbar", "Switchable Climate/Audio Controller", "Heated & Cooled Seats", "Bose 8-Speaker Sound"]', TRUE),

(10, 1, 'Skoda', 'Slavia Style 1.5 TSI DSG', 2023, 'GA 08 SS 1515', 2600.00, 5, 'Automatic', 'Petrol', 18900,
 '/cars/slavia.png',
 '["150HP Active Cylinder Tech", "Crystalline LED Lights", "521L Massive Boot Space", "Canton Subwoofer Audio", "Electronic Differential Lock"]', TRUE),

(11, 5, 'Maruti Suzuki', 'Swift ZXi+ Dual Tone', 2024, 'MH 14 SW 1122', 1400.00, 5, 'Manual', 'Petrol', 7800,
 '/cars/swift.jpg',
 '["Z-Series 25.75km/l Fuel Efficiency", "9-inch SmartPlay Pro+", "Arkamys Surround Sense", "Cruise Control", "LED Projector Headlamps"]', TRUE),

(12, 5, 'Hyundai', 'i20 N-Line N8 DCT', 2023, 'TS 09 NL 7788', 1900.00, 5, 'Automatic', 'Petrol', 14200,
 '/cars/i20.jpg',
 '["Throaty Twin-Tip Exhaust", "N-Line Leather Gear Knob", "Stiffened Sport Suspension", "All-4 Disc Brakes", "Paddle Shifters"]', TRUE),

(13, 3, 'Tata', 'Tiago.ev Tech LUX', 2024, 'WB 02 TE 3344', 1600.00, 5, 'Automatic', 'Electric', 11000,
 '/cars/tiago.jpg',
 '["Fast DC Charging Compatible", "Multi-Mode Regenerative Braking", "Ziptron High Voltage Tech", "Harman Infotainment", "Connected Car App"]', TRUE),

(14, 3, 'MG', 'ZS EV Exclusive Pro', 2024, 'DL 09 ZS 6655', 3200.00, 5, 'Automatic', 'Electric', 13500,
 '/cars/mg-zs.jpg',
 '["50.3kWh Prismatic Battery", "Dual-Pane Panoramic Skyroof", "Traffic Jam Assist", "PM2.5 Air Filter", "i-SMART 75+ Connected Features"]', TRUE),

(15, 4, 'BMW', '3 Series Gran Limousine M Sport', 2024, 'KA 04 BM 3333', 8500.00, 5, 'Automatic', 'Petrol', 9000,
 '/cars/bmw3.jpg',
 '["Extended Wheelbase Limousine Cabin", "Curved Panoramic Twin Display", "Harman Kardon 16-Speakers", "Vernasca Leather", "M Aerodynamic Kit"]', TRUE),

(16, 4, 'Mercedes-Benz', 'GLA 220d 4MATIC AMG Line', 2024, 'MH 02 MB 2200', 9200.00, 5, 'Automatic', 'Diesel', 8100,
 '/cars/mercedes-gla.jpg',
 '["AMG Body Styling", "4MATIC All-Wheel Drive", "Burmester Surround Sound", "64-Colour Ambient Lighting", "Active Park Assist"]', TRUE)
ON DUPLICATE KEY UPDATE `license_plate`=VALUES(`license_plate`);

-- ----------------------------------------------------------------------------
-- 4. SEED BOOKINGS (Past, Active, Upcoming)
-- ----------------------------------------------------------------------------
INSERT INTO `bookings` (`id`, `booking_code`, `user_id`, `car_id`, `start_date`, `end_date`, `total_days`, `daily_rate`, `total_amount`, `status`, `cancellation_reason`) VALUES
(1, 'CRB-IND-9001', 2, 1, '2026-09-01', '2026-09-04', 3, 3800.00, 11400.00, 'completed', NULL),
(2, 'CRB-IND-9002', 3, 2, '2026-09-10', '2026-09-14', 4, 6500.00, 26000.00, 'completed', NULL),
(3, 'CRB-IND-9003', 4, 3, '2026-10-01', '2026-10-04', 3, 2600.00, 7800.00, 'completed', NULL),
(4, 'CRB-IND-9004', 2, 15, '2026-10-25', '2026-10-28', 3, 8500.00, 25500.00, 'confirmed', NULL),
(5, 'CRB-IND-9005', 5, 8, '2026-10-22', '2026-10-25', 3, 2200.00, 6600.00, 'confirmed', NULL),
(6, 'CRB-IND-9006', 3, 4, '2026-10-18', '2026-10-20', 2, 4200.00, 8400.00, 'pending', NULL),
(7, 'CRB-IND-9007', 4, 6, '2026-09-20', '2026-09-23', 3, 3600.00, 10800.00, 'cancelled', 'Route flooded due to Western Ghats monsoon red alert')
ON DUPLICATE KEY UPDATE `booking_code`=VALUES(`booking_code`);

-- ----------------------------------------------------------------------------
-- 5. SEED PAYMENTS (Matching the Bookings with UPI & Card)
-- ----------------------------------------------------------------------------
INSERT INTO `payments` (`id`, `booking_id`, `transaction_id`, `amount`, `payment_method`, `payment_status`, `card_last_four`, `payment_date`) VALUES
(1, 1, 'UPI-HDFC-20260901-01', 11400.00, 'UPI', 'completed', '9012', '2026-09-01 10:14:22'),
(2, 2, 'TXN-ICICI-20260910-02', 26000.00, 'Credit Card', 'completed', '8811', '2026-09-10 14:32:05'),
(3, 3, 'UPI-GPAY-20261001-03', 7800.00, 'UPI', 'completed', '5541', '2026-10-01 09:05:44'),
(4, 4, 'TXN-AMEX-20261014-04', 25500.00, 'Credit Card', 'completed', '4242', '2026-10-14 18:22:10'),
(5, 5, 'UPI-PAYTM-20261014-05', 6600.00, 'UPI', 'completed', '3321', '2026-10-14 20:45:00')
ON DUPLICATE KEY UPDATE `transaction_id`=VALUES(`transaction_id`);

-- ----------------------------------------------------------------------------
-- 6. SEED REVIEWS (Realistic Indian User Feedback)
-- ----------------------------------------------------------------------------
INSERT INTO `reviews` (`id`, `user_id`, `car_id`, `booking_id`, `rating`, `comment`, `created_at`) VALUES
(1, 2, 1, 1, 5, 'Drove the Thar 4x4 up to Lonavala and Pawna. Beast on rough ghat roads, automatic transmission was effortless in Mumbai traffic!', '2026-09-05 11:20:00'),
(2, 3, 2, 2, 5, 'The Fortuner Legender commanded total respect on the Delhi-Agra expressway. Impeccably clean, powerful diesel engine.', '2026-09-15 09:45:00'),
(3, 4, 3, 3, 4, 'Nexon.ev battery easily gave 380km real world on our Bengaluru to Mysore trip. Quiet cabin and zero fuel expense!', '2026-10-04 16:12:30'),
(4, 5, 15, NULL, 5, 'The 3-Series Gran Limousine was sensational for a luxury wedding arrival in Hyderabad. Rear legroom is immense.', '2026-10-10 13:00:00'),
(5, 2, 8, NULL, 5, 'Honda City hybrid delivered phenomenal 24 km/l mileage on Mumbai-Pune expressway. Pure peace of mind.', '2026-10-12 18:30:00')
ON DUPLICATE KEY UPDATE `id`=VALUES(`id`);
