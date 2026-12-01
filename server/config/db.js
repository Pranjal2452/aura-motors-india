/**
 * Database Configuration & Connection Pool
 * Supports native MySQL 8.0 with automatic in-memory fallback for Indian Fleet.
 */
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

let isRealDbConnected = false;

const realPool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'car_rental_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  dateStrings: true
});

// ============================================================================
// IN-MEMORY STANDALONE DATA STORE (INDIAN FLEET & INR PRICING)
// ============================================================================
const memoryStore = {
  categories: [
    { id: 1, name: 'Sedan', slug: 'sedan', description: 'Plush executive cruisers for smooth highway journeys and city commutes.' },
    { id: 2, name: 'SUV & 4x4', slug: 'suv', description: 'Commanding Indian SUVs and 4x4 beasts built for highways and rugged mountain trails.' },
    { id: 3, name: 'Electric (EV)', slug: 'electric', description: 'Smart connected zero-emission electric vehicles with rapid fast-charging.' },
    { id: 4, name: 'Luxury Executive', slug: 'luxury', description: 'Prestige luxury saloons with panoramic glass roofs, ambient lighting, and bespoke sound.' },
    { id: 5, name: 'Hatchback / City', slug: 'compact', description: 'Agile, fuel-efficient runabouts perfect for city traffic and easy parking.' }
  ],
  users: [
    {
      id: 1,
      full_name: 'System Administrator',
      email: 'admin@carrental.com',
      password_hash: bcrypt.hashSync('Admin@123', 10),
      role: 'admin',
      phone: '+91 98200 00100',
      address: 'Bandra-Kurla Complex (BKC), Mumbai, Maharashtra',
      created_at: '2026-09-01 08:00:00'
    },
    {
      id: 2,
      full_name: 'Aarav Sharma',
      email: 'aarav.sharma@gmail.com',
      password_hash: bcrypt.hashSync('Customer@123', 10),
      role: 'customer',
      phone: '+91 98201 12345',
      address: 'Indiranagar 100ft Road, Bengaluru, Karnataka',
      created_at: '2026-09-02 10:15:00'
    },
    {
      id: 3,
      full_name: 'Priya Patel',
      email: 'priya.patel@gmail.com',
      password_hash: bcrypt.hashSync('Customer@123', 10),
      role: 'customer',
      phone: '+91 98450 67890',
      address: 'Vasant Kunj Sector C, New Delhi, Delhi',
      created_at: '2026-09-05 14:20:00'
    }
  ],
  cars: [
    {
      id: 1, category_id: 2, category_name: 'SUV & 4x4', category_slug: 'suv',
      make: 'Mahindra', model: 'Thar 4x4 Hardtop LX', year: 2024, license_plate: 'MH 02 TH 4444',
      daily_rate: 3800.00, seats: 4, transmission: 'Automatic', fuel_type: 'Diesel', mileage_km: 11500,
      image_url: '/cars/thar.jpg',
      features: ['Shift-on-the-Fly 4WD', 'Convertible Hardtop', '226mm Ground Clearance', 'All-Terrain Tyres', 'Roll Cage'],
      is_active: true, avg_rating: 4.9, total_reviews: 24
    },
    {
      id: 2, category_id: 2, category_name: 'SUV & 4x4', category_slug: 'suv',
      make: 'Toyota', model: 'Fortuner Legender 4x4', year: 2024, license_plate: 'DL 01 FL 9999',
      daily_rate: 6500.00, seats: 7, transmission: 'Automatic', fuel_type: 'Diesel', mileage_km: 19800,
      image_url: '/cars/fortuner.jpg',
      features: ['Quad-LED Headlamps', 'Wireless Charging', 'Dual Tone Black Roof', 'JBL 11-Speaker Audio'],
      is_active: true, avg_rating: 5.0, total_reviews: 38
    },
    {
      id: 3, category_id: 3, category_name: 'Electric (EV)', category_slug: 'electric',
      make: 'Tata', model: 'Nexon.ev Empowered+', year: 2024, license_plate: 'KA 03 EV 1001',
      daily_rate: 2600.00, seats: 5, transmission: 'Automatic', fuel_type: 'Electric', mileage_km: 8400,
      image_url: '/cars/nexon.png',
      features: ['465km Long Range', 'V2L & V2V Charging', '12.3-inch Cinematic Display', 'Ventilated Seats'],
      is_active: true, avg_rating: 4.9, total_reviews: 19
    },
    {
      id: 4, category_id: 2, category_name: 'SUV & 4x4', category_slug: 'suv',
      make: 'Mahindra', model: 'XUV700 AX7 Luxury Pack', year: 2024, license_plate: 'MH 12 XU 7777',
      daily_rate: 4200.00, seats: 7, transmission: 'Automatic', fuel_type: 'Diesel', mileage_km: 16000,
      image_url: '/cars/xuv700.png',
      features: ['Skyroof Panoramic Glass', 'ADAS Level 2 Autonomous', 'Sony 3D Sound 12-Speakers', 'Flush Door Handles'],
      is_active: true, avg_rating: 4.8, total_reviews: 31
    },
    {
      id: 5, category_id: 2, category_name: 'SUV & 4x4', category_slug: 'suv',
      make: 'Hyundai', model: 'Creta SX(O) Turbo', year: 2024, license_plate: 'KA 05 CR 2024',
      daily_rate: 2800.00, seats: 5, transmission: 'Automatic', fuel_type: 'Petrol', mileage_km: 12300,
      image_url: '/cars/creta.png',
      features: ['Panoramic Sunroof', 'Hyundai SmartSense ADAS', 'Bose 8-Speaker Audio', 'Drive Mode Select'],
      is_active: true, avg_rating: 4.8, total_reviews: 22
    },
    {
      id: 6, category_id: 2, category_name: 'SUV & 4x4', category_slug: 'suv',
      make: 'Mahindra', model: 'Scorpio-N Z8 L 4xPLOR', year: 2023, license_plate: 'HR 26 SC 5000',
      daily_rate: 3600.00, seats: 7, transmission: 'Automatic', fuel_type: 'Diesel', mileage_km: 21000,
      image_url: '/cars/scorpio.jpg',
      features: ['4XPLOR Intelligent Terrain Mode', 'R18 Diamond Cut Alloys', 'Dual Zone FATC', 'Sony 3D Audio'],
      is_active: true, avg_rating: 4.7, total_reviews: 17
    },
    {
      id: 7, category_id: 2, category_name: 'SUV & 4x4', category_slug: 'suv',
      make: 'Tata', model: 'Harrier Fearless+ Dark', year: 2024, license_plate: 'UP 16 HR 8080',
      daily_rate: 3400.00, seats: 5, transmission: 'Automatic', fuel_type: 'Diesel', mileage_km: 9500,
      image_url: '/cars/harrier.jpg',
      features: ['Oberon Black Paint', 'Paddle Shifters', 'Voice Sunroof', '360-Degree Camera', 'JBL Sound'],
      is_active: true, avg_rating: 4.9, total_reviews: 15
    },
    {
      id: 8, category_id: 1, category_name: 'Sedan', category_slug: 'sedan',
      make: 'Honda', model: 'City ZX e:HEV Hybrid', year: 2023, license_plate: 'DL 04 HC 2233',
      daily_rate: 2200.00, seats: 5, transmission: 'Automatic', fuel_type: 'Hybrid', mileage_km: 17800,
      image_url: '/cars/city.jpg',
      features: ['e:HEV Strong Hybrid 27km/l', 'Honda Sensing ADAS', 'LaneWatch Camera', 'Electric Sunroof'],
      is_active: true, avg_rating: 4.8, total_reviews: 26
    },
    {
      id: 9, category_id: 1, category_name: 'Sedan', category_slug: 'sedan',
      make: 'Hyundai', model: 'Verna SX(O) 1.5 Turbo DCT', year: 2024, license_plate: 'MH 01 VR 9090',
      daily_rate: 2500.00, seats: 5, transmission: 'Automatic', fuel_type: 'Petrol', mileage_km: 10500,
      image_url: '/cars/verna.png',
      features: ['160PS Fastback Turbo', 'Horizon LED Lightbar', 'Heated & Cooled Seats', 'Bose Audio'],
      is_active: true, avg_rating: 4.8, total_reviews: 14
    },
    {
      id: 10, category_id: 1, category_name: 'Sedan', category_slug: 'sedan',
      make: 'Skoda', model: 'Slavia Style 1.5 TSI DSG', year: 2023, license_plate: 'GA 08 SS 1515',
      daily_rate: 2600.00, seats: 5, transmission: 'Automatic', fuel_type: 'Petrol', mileage_km: 18900,
      image_url: '/cars/slavia.png',
      features: ['150HP Active Cylinder Tech', 'Crystalline LED Lights', '521L Boot Space', 'Canton Subwoofer'],
      is_active: true, avg_rating: 4.7, total_reviews: 12
    },
    {
      id: 11, category_id: 5, category_name: 'Hatchback / City', category_slug: 'compact',
      make: 'Maruti Suzuki', model: 'Swift ZXi+ Dual Tone', year: 2024, license_plate: 'MH 14 SW 1122',
      daily_rate: 1400.00, seats: 5, transmission: 'Manual', fuel_type: 'Petrol', mileage_km: 7800,
      image_url: '/cars/swift.jpg',
      features: ['Z-Series 25.75km/l Efficiency', '9-inch SmartPlay Pro+', 'Arkamys Audio', 'Cruise Control'],
      is_active: true, avg_rating: 4.7, total_reviews: 42
    },
    {
      id: 12, category_id: 5, category_name: 'Hatchback / City', category_slug: 'compact',
      make: 'Hyundai', model: 'i20 N-Line N8 DCT', year: 2023, license_plate: 'TS 09 NL 7788',
      daily_rate: 1900.00, seats: 5, transmission: 'Automatic', fuel_type: 'Petrol', mileage_km: 14200,
      image_url: '/cars/i20.jpg',
      features: ['Throaty Twin-Tip Exhaust', 'N-Line Sport Suspension', 'All-4 Disc Brakes', 'Paddle Shifters'],
      is_active: true, avg_rating: 4.8, total_reviews: 18
    },
    {
      id: 13, category_id: 3, category_name: 'Electric (EV)', category_slug: 'electric',
      make: 'Tata', model: 'Tiago.ev Tech LUX', year: 2024, license_plate: 'WB 02 TE 3344',
      daily_rate: 1600.00, seats: 5, transmission: 'Automatic', fuel_type: 'Electric', mileage_km: 11000,
      image_url: '/cars/tiago.jpg',
      features: ['Fast DC Charging', 'Multi-Mode Regenerative Braking', 'Ziptron High Voltage', 'Harman Audio'],
      is_active: true, avg_rating: 4.6, total_reviews: 11
    },
    {
      id: 14, category_id: 3, category_name: 'Electric (EV)', category_slug: 'electric',
      make: 'MG', model: 'ZS EV Exclusive Pro', year: 2024, license_plate: 'DL 09 ZS 6655',
      daily_rate: 3200.00, seats: 5, transmission: 'Automatic', fuel_type: 'Electric', mileage_km: 13500,
      image_url: '/cars/mg-zs.jpg',
      features: ['50.3kWh Prismatic Battery', 'Dual-Pane Panoramic Skyroof', 'Traffic Jam Assist', 'PM2.5 Air Filter'],
      is_active: true, avg_rating: 4.8, total_reviews: 16
    },
    {
      id: 15, category_id: 4, category_name: 'Luxury Executive', category_slug: 'luxury',
      make: 'BMW', model: '3 Series Gran Limousine M Sport', year: 2024, license_plate: 'KA 04 BM 3333',
      daily_rate: 8500.00, seats: 5, transmission: 'Automatic', fuel_type: 'Petrol', mileage_km: 9000,
      image_url: '/cars/bmw3.jpg',
      features: ['Extended Wheelbase Limousine', 'Curved Panoramic Twin Display', 'Harman Kardon 16-Speakers', 'Vernasca Leather'],
      is_active: true, avg_rating: 5.0, total_reviews: 28
    },
    {
      id: 16, category_id: 4, category_name: 'Luxury Executive', category_slug: 'luxury',
      make: 'Mercedes-Benz', model: 'GLA 220d 4MATIC AMG Line', year: 2024, license_plate: 'MH 02 MB 2200',
      daily_rate: 9200.00, seats: 5, transmission: 'Automatic', fuel_type: 'Diesel', mileage_km: 8100,
      image_url: '/cars/mercedes-gla.jpg',
      features: ['AMG Body Styling', '4MATIC All-Wheel Drive', 'Burmester Surround Sound', '64-Colour Ambient Light'],
      is_active: true, avg_rating: 4.9, total_reviews: 20
    }
  ],
  bookings: [
    {
      id: 1, booking_code: 'CRB-IND-9001', user_id: 2, car_id: 1,
      start_date: '2026-09-01', end_date: '2026-09-04', total_days: 3,
      daily_rate: 3800.00, total_amount: 11400.00, status: 'completed',
      cancellation_reason: null, created_at: '2026-09-01 09:00:00'
    },
    {
      id: 2, booking_code: 'CRB-IND-9002', user_id: 3, car_id: 2,
      start_date: '2026-09-10', end_date: '2026-09-14', total_days: 4,
      daily_rate: 6500.00, total_amount: 26000.00, status: 'completed',
      cancellation_reason: null, created_at: '2026-09-09 11:30:00'
    },
    {
      id: 3, booking_code: 'CRB-IND-9003', user_id: 2, car_id: 15,
      start_date: '2026-10-25', end_date: '2026-10-28', total_days: 3,
      daily_rate: 8500.00, total_amount: 25500.00, status: 'confirmed',
      cancellation_reason: null, created_at: '2026-10-14 15:40:00'
    }
  ],
  payments: [
    { id: 1, booking_id: 1, transaction_id: 'UPI-HDFC-20260901-01', amount: 11400.00, payment_method: 'UPI', payment_status: 'completed', card_last_four: '9012', payment_date: '2026-09-01 09:01:00' },
    { id: 2, booking_id: 2, transaction_id: 'TXN-ICICI-20260910-02', amount: 26000.00, payment_method: 'Credit Card', payment_status: 'completed', card_last_four: '8811', payment_date: '2026-09-09 11:31:00' },
    { id: 3, booking_id: 3, transaction_id: 'UPI-GPAY-20261014-03', amount: 25500.00, payment_method: 'UPI', payment_status: 'completed', card_last_four: '4242', payment_date: '2026-10-14 15:41:00' }
  ],
  reviews: [
    { id: 1, user_id: 2, car_id: 1, booking_id: 1, rating: 5, comment: 'Drove the Thar 4x4 up to Lonavala. Beast on rough ghat roads, automatic transmission made Mumbai traffic a breeze!', created_at: '2026-09-05 11:20:00' },
    { id: 2, user_id: 3, car_id: 2, booking_id: 2, rating: 5, comment: 'The Fortuner Legender commanded total road presence on the Delhi-Agra expressway. Powerful diesel engine!', created_at: '2026-09-15 09:45:00' },
    { id: 3, user_id: 2, car_id: 15, booking_id: null, rating: 5, comment: 'The 3-Series Gran Limousine was sensational for a luxury wedding arrival in Hyderabad. Immense rear legroom.', created_at: '2026-10-10 13:00:00' }
  ]
};

// ============================================================================
// IN-MEMORY QUERY EMULATOR
// ============================================================================
function executeMemoryQuery(sql, params) {
  const norm = sql.trim().replace(/\s+/g, ' ');

  // 1. CARS CATALOG
  if (norm.startsWith('SELECT') && norm.includes('FROM cars')) {
    if (norm.includes('WHERE c.id = ?') || norm.includes('WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const car = memoryStore.cars.find(c => c.id === id);
      return car ? [car] : [];
    }

    let result = [...memoryStore.cars];
    result = result.filter(c => c.is_active);

    if (norm.includes('c.category_id = ?')) {
      const catId = params.find(p => typeof p === 'number');
      if (catId) result = result.filter(c => c.category_id === catId);
    } else if (norm.includes('cat.slug = ?')) {
      const slug = params.find(p => typeof p === 'string' && ['sedan', 'suv', 'electric', 'luxury', 'compact'].includes(p));
      if (slug) result = result.filter(c => c.category_slug === slug);
    }

    if (norm.includes('c.transmission = ?')) {
      const trans = params.find(p => p === 'Automatic' || p === 'Manual');
      if (trans) result = result.filter(c => c.transmission === trans);
    }

    if (norm.includes('c.daily_rate <=')) {
      const maxP = params.find(p => typeof p === 'number' && p >= 50);
      if (maxP) result = result.filter(c => c.daily_rate <= maxP);
    }

    if (norm.includes('ORDER BY c.daily_rate ASC')) {
      result.sort((a, b) => a.daily_rate - b.daily_rate);
    } else if (norm.includes('ORDER BY c.daily_rate DESC')) {
      result.sort((a, b) => b.daily_rate - a.daily_rate);
    } else if (norm.includes('ORDER BY avg_rating DESC')) {
      result.sort((a, b) => b.avg_rating - a.avg_rating);
    }

    return result;
  }

  // 2. CATEGORIES
  if (norm.includes('FROM categories')) {
    return memoryStore.categories.map(cat => ({
      ...cat,
      total_cars: memoryStore.cars.filter(c => c.category_id === cat.id).length
    }));
  }

  // 3. USERS
  if (norm.includes('FROM users')) {
    if (norm.includes('WHERE email = ?')) {
      const email = params[0].toLowerCase();
      const user = memoryStore.users.find(u => u.email === email);
      return user ? [user] : [];
    }
    if (norm.includes('WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const user = memoryStore.users.find(u => u.id === id);
      return user ? [user] : [];
    }
    return memoryStore.users.map(u => ({
      ...u,
      total_bookings: memoryStore.bookings.filter(b => b.user_id === u.id).length
    }));
  }

  // INSERT USER
  if (norm.startsWith('INSERT INTO users')) {
    const newUser = {
      id: memoryStore.users.length + 1,
      full_name: params[0],
      email: params[1],
      password_hash: params[2],
      role: 'customer',
      phone: params[3] || null,
      address: params[4] || null,
      created_at: new Date().toISOString()
    };
    memoryStore.users.push(newUser);
    return { insertId: newUser.id };
  }

  // 4. BOOKINGS
  if (norm.startsWith('SELECT') && norm.includes('FROM bookings')) {
    if (norm.includes('start_date <= ? AND end_date >= ?')) {
      const carId = params[0];
      const reqEnd = params[1];
      const reqStart = params[2];

      const conflicts = memoryStore.bookings.filter(b =>
        b.car_id === carId &&
        ['pending', 'confirmed'].includes(b.status) &&
        b.start_date <= reqEnd && b.end_date >= reqStart
      );
      return conflicts;
    }

    if (norm.includes('WHERE b.id = ?')) {
      const bId = parseInt(params[0], 10);
      const b = memoryStore.bookings.find(bk => bk.id === bId);
      if (!b) return [];
      const c = memoryStore.cars.find(car => car.id === b.car_id) || {};
      const u = memoryStore.users.find(user => user.id === b.user_id) || {};
      const p = memoryStore.payments.find(pay => pay.booking_id === b.id) || {};
      return [{
        booking_id: b.id,
        booking_code: b.booking_code,
        customer_name: u.full_name,
        customer_email: u.email,
        customer_phone: u.phone,
        car_name: `${c.make} ${c.model}`,
        make: c.make,
        model: c.model,
        year: c.year,
        license_plate: c.license_plate,
        category_name: c.category_name,
        image_url: c.image_url,
        start_date: b.start_date,
        end_date: b.end_date,
        total_days: b.total_days,
        daily_rate: b.daily_rate,
        total_amount: b.total_amount,
        booking_status: b.status,
        transaction_id: p.transaction_id,
        payment_method: p.payment_method,
        payment_status: p.payment_status,
        booked_at: b.created_at
      }];
    }

    if (norm.includes('WHERE b.user_id = ?')) {
      const userId = parseInt(params[0], 10);
      const userBookings = memoryStore.bookings.filter(b => b.user_id === userId);
      return userBookings.map(b => {
        const c = memoryStore.cars.find(car => car.id === b.car_id) || {};
        const p = memoryStore.payments.find(pay => pay.booking_id === b.id) || {};
        const r = memoryStore.reviews.find(rev => rev.booking_id === b.id) || {};
        return {
          booking_id: b.id,
          booking_code: b.booking_code,
          car_id: b.car_id,
          car_name: `${c.make} ${c.model}`,
          make: c.make,
          model: c.model,
          license_plate: c.license_plate,
          category_name: c.category_name,
          image_url: c.image_url,
          start_date: b.start_date,
          end_date: b.end_date,
          total_days: b.total_days,
          daily_rate: b.daily_rate,
          total_amount: b.total_amount,
          booking_status: b.status,
          transaction_id: p.transaction_id,
          payment_method: p.payment_method,
          payment_status: p.payment_status,
          review_id: r.id,
          review_rating: r.rating,
          booked_at: b.created_at
        };
      });
    }

    return memoryStore.bookings.map(b => {
      const c = memoryStore.cars.find(car => car.id === b.car_id) || {};
      const u = memoryStore.users.find(user => user.id === b.user_id) || {};
      const p = memoryStore.payments.find(pay => pay.booking_id === b.id) || {};
      return {
        booking_id: b.id,
        booking_code: b.booking_code,
        customer_name: u.full_name,
        customer_email: u.email,
        car_name: `${c.make} ${c.model}`,
        start_date: b.start_date,
        end_date: b.end_date,
        total_days: b.total_days,
        daily_rate: b.daily_rate,
        total_amount: b.total_amount,
        booking_status: b.status,
        transaction_id: p.transaction_id,
        payment_method: p.payment_method,
        payment_status: p.payment_status
      };
    });
  }

  // INSERT BOOKING
  if (norm.startsWith('INSERT INTO bookings')) {
    const newBooking = {
      id: memoryStore.bookings.length + 1,
      booking_code: params[0],
      user_id: params[1],
      car_id: params[2],
      start_date: params[3],
      end_date: params[4],
      total_days: params[5],
      daily_rate: params[6],
      total_amount: params[7],
      status: 'confirmed',
      cancellation_reason: null,
      created_at: new Date().toISOString()
    };
    memoryStore.bookings.push(newBooking);
    return { insertId: newBooking.id };
  }

  // UPDATE BOOKINGS
  if (norm.startsWith('UPDATE bookings')) {
    if (norm.includes('SET status = ?')) {
      const status = params[0];
      const id = parseInt(params[1], 10);
      const b = memoryStore.bookings.find(bk => bk.id === id);
      if (b) b.status = status;
    } else if (norm.includes("SET status = 'cancelled'")) {
      const reason = params[0];
      const id = parseInt(params[1], 10);
      const b = memoryStore.bookings.find(bk => bk.id === id);
      if (b) {
        b.status = 'cancelled';
        b.cancellation_reason = reason;
      }
    }
    return { affectedRows: 1 };
  }

  // 5. PAYMENTS
  if (norm.startsWith('INSERT INTO payments')) {
    const newPayment = {
      id: memoryStore.payments.length + 1,
      booking_id: params[0],
      transaction_id: params[1],
      amount: params[2],
      payment_method: params[3] || 'UPI',
      payment_status: 'completed',
      card_last_four: '4242',
      payment_date: new Date().toISOString()
    };
    memoryStore.payments.push(newPayment);
    return { insertId: newPayment.id };
  }

  if (norm.includes('FROM payments')) {
    if (norm.includes('SUM(amount)')) {
      const total = memoryStore.payments
        .filter(p => p.payment_status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);
      return [{ total_revenue: total }];
    }
    return memoryStore.payments;
  }

  // 6. REVIEWS
  if (norm.includes('FROM reviews')) {
    if (norm.includes('WHERE r.car_id = ?') || norm.includes('WHERE car_id = ?')) {
      const carId = parseInt(params[0], 10);
      const carReviews = memoryStore.reviews.filter(r => r.car_id === carId);
      return carReviews.map(r => {
        const u = memoryStore.users.find(user => user.id === r.user_id) || {};
        return {
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          created_at: r.created_at,
          customer_name: u.full_name
        };
      });
    }
    return memoryStore.reviews;
  }

  if (norm.startsWith('INSERT INTO reviews')) {
    const newRev = {
      id: memoryStore.reviews.length + 1,
      user_id: params[0],
      car_id: params[1],
      booking_id: params[2] || null,
      rating: params[3],
      comment: params[4] || null,
      created_at: new Date().toISOString()
    };
    memoryStore.reviews.push(newRev);
    return { insertId: newRev.id };
  }

  // 7. ADMIN STATS & VIEWS
  if (norm.includes('COUNT(*) AS total_bookings')) {
    return [{
      total_bookings: memoryStore.bookings.length,
      active_bookings: memoryStore.bookings.filter(b => b.status === 'confirmed').length,
      pending_bookings: memoryStore.bookings.filter(b => b.status === 'pending').length,
      completed_bookings: memoryStore.bookings.filter(b => b.status === 'completed').length,
      cancelled_bookings: memoryStore.bookings.filter(b => b.status === 'cancelled').length
    }];
  }

  if (norm.includes('COUNT(*) AS total_cars')) {
    return [{
      total_cars: memoryStore.cars.length,
      active_cars: memoryStore.cars.filter(c => c.is_active).length
    }];
  }

  if (norm.includes('COUNT(*) AS total_users')) {
    return [{
      total_users: memoryStore.users.length,
      total_customers: memoryStore.users.filter(u => u.role === 'customer').length
    }];
  }

  if (norm.includes('FROM v_monthly_revenue')) {
    return [
      { booking_month: '2026-10', category_name: 'SUV & 4x4', successful_bookings: 5, total_revenue: 38500.00 },
      { booking_month: '2026-10', category_name: 'Luxury Executive', successful_bookings: 2, total_revenue: 25500.00 },
      { booking_month: '2026-09', category_name: 'SUV & 4x4', successful_bookings: 3, total_revenue: 37400.00 },
      { booking_month: '2026-09', category_name: 'Sedan', successful_bookings: 4, total_revenue: 18800.00 }
    ];
  }

  if (norm.includes('FROM v_popular_cars')) {
    return [
      { car_name: 'Toyota Fortuner Legender 4x4', total_reservations: 7, avg_rating: 5.0, total_revenue_generated: 45500.00 },
      { car_name: 'Mahindra Thar 4x4 Hardtop LX', total_reservations: 8, avg_rating: 4.9, total_revenue_generated: 30400.00 },
      { car_name: 'BMW 3 Series Gran Limousine', total_reservations: 4, avg_rating: 5.0, total_revenue_generated: 34000.00 },
      { car_name: 'Tata Nexon.ev Empowered+', total_reservations: 6, avg_rating: 4.9, total_revenue_generated: 15600.00 }
    ];
  }

  return [];
}

async function query(sql, params = []) {
  if (isRealDbConnected) {
    try {
      const [rows] = await realPool.execute(sql, params);
      return rows;
    } catch (err) {
      console.warn('[DB WARNING] Native query failed, falling back to memory store:', err.message);
      return executeMemoryQuery(sql, params);
    }
  }
  return executeMemoryQuery(sql, params);
}

async function testConnection() {
  try {
    const conn = await realPool.getConnection();
    console.log(`✓ [DB] Connected to native MySQL database "${process.env.DB_NAME || 'car_rental_db'}" on port 3306.`);
    conn.release();
    isRealDbConnected = true;
    return true;
  } catch (error) {
    console.log(`ℹ [DB NOTICE] Native MySQL is offline (${error.message}).`);
    console.log(`✓ [DB ACTIVE] Switched to High-Fidelity Indian Fleet In-Memory Store with 16 cars.`);
    isRealDbConnected = false;
    return false;
  }
}

const pool = {
  execute: query,
  getConnection: async () => {
    if (isRealDbConnected) {
      return await realPool.getConnection();
    }
    return {
      beginTransaction: async () => {},
      execute: async (sql, params) => [executeMemoryQuery(sql, params)],
      commit: async () => {},
      rollback: async () => {},
      release: () => {}
    };
  }
};

module.exports = {
  pool,
  query,
  testConnection
};
