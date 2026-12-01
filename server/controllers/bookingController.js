/**
 * Booking Controller
 * Manages reservation lifecycle, date-overlap prevention logic,
 * dynamic pricing calculation, cancellation, and receipt generation.
 */
const { pool, query } = require('../config/db');

// Helper to generate unique human-readable booking codes
function generateBookingCode() {
  const year = new Date().getFullYear();
  const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
  const timestamp = Date.now().toString().slice(-4);
  return `CRB-${year}-${randomHex}${timestamp}`;
}

// POST /api/bookings
// Creates a new reservation with transactional date-overlap checking
async function createBooking(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { car_id, start_date, end_date, notes } = req.body;
    const user_id = req.user.id;

    if (!car_id || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        error: 'Car ID, start date, and end date are required.'
      });
    }

    const start = new Date(start_date);
    const end = new Date(end_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid date format. Expected YYYY-MM-DD.'
      });
    }

    if (end < start) {
      return res.status(400).json({
        success: false,
        error: 'End date must be on or after start date.'
      });
    }

    // Calculate duration in days (minimum 1 day)
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
    const total_days = diffDays === 0 ? 1 : diffDays;

    // Start SQL Transaction to prevent race conditions during overlap validation
    await connection.beginTransaction();

    // 1. Fetch car specs and check availability flag
    const [cars] = await connection.execute(
      'SELECT id, make, model, daily_rate, is_active FROM cars WHERE id = ? FOR UPDATE',
      [car_id]
    );

    if (cars.length === 0 || !cars[0].is_active) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        error: 'Vehicle not found or currently not available for rent.'
      });
    }

    const car = cars[0];
    const daily_rate = parseFloat(car.daily_rate);
    const total_amount = parseFloat((daily_rate * total_days).toFixed(2));

    // 2. Concurrency Check: Check for overlapping bookings
    // Overlap logic: (existing.start <= requested.end) AND (existing.end >= requested.start)
    const [conflicts] = await connection.execute(
      `SELECT id, booking_code, start_date, end_date
       FROM bookings
       WHERE car_id = ?
         AND status IN ('pending', 'confirmed')
         AND (start_date <= ? AND end_date >= ?)
       FOR UPDATE`,
      [car_id, end_date, start_date]
    );

    if (conflicts.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        error: `Booking conflict: This car is already booked from ${conflicts[0].start_date} to ${conflicts[0].end_date}. Please choose different dates.`
      });
    }

    // 3. Create Booking Record
    const booking_code = generateBookingCode();
    const [bookingResult] = await connection.execute(
      `INSERT INTO bookings
       (booking_code, user_id, car_id, start_date, end_date, total_days, daily_rate, total_amount, status, cancellation_reason)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', NULL)`,
      [booking_code, user_id, car_id, start_date, end_date, total_days, daily_rate, total_amount]
    );

    const booking_id = bookingResult.insertId;

    // 4. Create Simulated Payment Record (Mock Payment Gateway)
    const transaction_id = `TXN-SIM-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;
    await connection.execute(
      `INSERT INTO payments
       (booking_id, transaction_id, amount, payment_method, payment_status, card_last_four)
       VALUES (?, ?, ?, 'Credit Card', 'completed', '4242')`,
      [booking_id, transaction_id, total_amount]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully!',
      data: {
        booking_id,
        booking_code,
        car_name: `${car.make} ${car.model}`,
        start_date,
        end_date,
        total_days,
        daily_rate,
        total_amount,
        status: 'confirmed',
        payment: {
          transaction_id,
          status: 'completed',
          method: 'Credit Card (Mock)'
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
}

// GET /api/bookings/my
// Returns current authenticated customer's booking history
async function getMyBookings(req, res, next) {
  try {
    const user_id = req.user.id;

    const bookings = await query(
      `SELECT
        b.id AS booking_id,
        b.booking_code,
        b.car_id,
        c.make,
        c.model,
        CONCAT(c.make, ' ', c.model) AS car_name,
        c.image_url,
        c.license_plate,
        cat.name AS category_name,
        b.start_date,
        b.end_date,
        b.total_days,
        b.daily_rate,
        b.total_amount,
        b.status AS booking_status,
        b.cancellation_reason,
        b.created_at AS booked_at,
        p.transaction_id,
        p.payment_status,
        p.payment_method,
        r.id AS review_id,
        r.rating AS review_rating
      FROM bookings b
      INNER JOIN cars c ON b.car_id = c.id
      INNER JOIN categories cat ON c.category_id = cat.id
      LEFT JOIN payments p ON b.id = p.booking_id
      LEFT JOIN reviews r ON b.id = r.booking_id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC`,
      [user_id]
    );

    res.json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/bookings/all (Admin only)
// Returns all bookings across the entire platform with filter options
async function getAllBookings(req, res, next) {
  try {
    const { status, search } = req.query;

    let sql = `
      SELECT
        b.id AS booking_id,
        b.booking_code,
        b.user_id,
        u.full_name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,
        b.car_id,
        CONCAT(c.make, ' ', c.model) AS car_name,
        c.license_plate,
        b.start_date,
        b.end_date,
        b.total_days,
        b.daily_rate,
        b.total_amount,
        b.status AS booking_status,
        b.cancellation_reason,
        b.created_at AS booked_at,
        p.transaction_id,
        p.payment_status,
        p.payment_method
      FROM bookings b
      INNER JOIN users u ON b.user_id = u.id
      INNER JOIN cars c ON b.car_id = c.id
      LEFT JOIN payments p ON b.id = p.booking_id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND b.status = ?';
      params.push(status);
    }

    if (search && search.trim() !== '') {
      sql += ' AND (b.booking_code LIKE ? OR u.full_name LIKE ? OR u.email LIKE ? OR c.make LIKE ? OR c.model LIKE ?)';
      const keyword = `%${search.trim()}%`;
      params.push(keyword, keyword, keyword, keyword, keyword);
    }

    sql += ' ORDER BY b.created_at DESC';

    const bookings = await query(sql, params);

    res.json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/bookings/:id
// Returns single booking details with full receipt fields
async function getBookingById(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    let sql = `
      SELECT
        b.id AS booking_id,
        b.booking_code,
        b.user_id,
        u.full_name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,
        u.address AS customer_address,
        b.car_id,
        c.make,
        c.model,
        c.year,
        c.transmission,
        c.fuel_type,
        c.seats,
        c.license_plate,
        c.image_url,
        cat.name AS category_name,
        b.start_date,
        b.end_date,
        b.total_days,
        b.daily_rate,
        b.total_amount,
        b.status AS booking_status,
        b.cancellation_reason,
        b.created_at AS booked_at,
        p.id AS payment_id,
        p.transaction_id,
        p.payment_status,
        p.payment_method,
        p.card_last_four,
        p.payment_date
      FROM bookings b
      INNER JOIN users u ON b.user_id = u.id
      INNER JOIN cars c ON b.car_id = c.id
      INNER JOIN categories cat ON c.category_id = cat.id
      LEFT JOIN payments p ON b.id = p.booking_id
      WHERE b.id = ?
    `;

    const params = [id];

    // Non-admins can only view their own bookings
    if (!isAdmin) {
      sql += ' AND b.user_id = ?';
      params.push(userId);
    }

    const bookings = await query(sql, params);

    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found or you do not have permission to access it.'
      });
    }

    res.json({
      success: true,
      data: bookings[0]
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/bookings/:id/cancel
// Customer or Admin cancellation
async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    // Verify booking ownership
    let checkSql = 'SELECT id, status, user_id FROM bookings WHERE id = ?';
    const checkParams = [id];
    if (!isAdmin) {
      checkSql += ' AND user_id = ?';
      checkParams.push(userId);
    }

    const bookings = await query(checkSql, checkParams);

    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found or unauthorized.'
      });
    }

    const booking = bookings[0];

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        error: 'Booking is already cancelled.'
      });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Completed rentals cannot be cancelled.'
      });
    }

    // Update booking status
    await query(
      `UPDATE bookings
       SET status = 'cancelled',
           cancellation_reason = ?
       WHERE id = ?`,
      [reason || 'Cancelled by user', id]
    );

    // Update payment status to refunded
    await query(
      `UPDATE payments
       SET payment_status = 'refunded'
       WHERE booking_id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Booking cancelled and simulated refund processed successfully.'
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/bookings/:id/status (Admin only)
// Admin status updater (e.g. mark completed, confirmed, etc.)
async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Allowed values: ${validStatuses.join(', ')}`
      });
    }

    await query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);

    res.json({
      success: true,
      message: `Booking status updated to "${status}".`
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus
};
