/**
 * Admin Controller
 * Aggregates high-level business intelligence, fleet status,
 * user directory, and views for the admin dashboard.
 */
const { query } = require('../config/db');

// GET /api/admin/stats
async function getDashboardStats(req, res, next) {
  try {
    // 1. Total Gross Revenue (from completed payments)
    const revenueRows = await query(
      `SELECT COALESCE(SUM(amount), 0.00) AS total_revenue
       FROM payments
       WHERE payment_status = 'completed'`
    );
    const totalRevenue = parseFloat(revenueRows[0].total_revenue);

    // 2. Booking Counts by Status
    const bookingCounts = await query(
      `SELECT
        COUNT(*) AS total_bookings,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS active_bookings,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_bookings,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_bookings,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_bookings
       FROM bookings`
    );

    // 3. Fleet Vehicle Counts
    const carCounts = await query(
      `SELECT
        COUNT(*) AS total_cars,
        SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) AS active_cars
       FROM cars`
    );

    // 4. User Directory Counts
    const userCounts = await query(
      `SELECT
        COUNT(*) AS total_users,
        SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) AS total_customers
       FROM users`
    );

    // 5. Monthly Revenue Breakdown from Database View
    const monthlyRevenue = await query(
      `SELECT * FROM v_monthly_revenue LIMIT 6`
    );

    // 6. Top Fleet Performers from Database View
    const topCars = await query(
      `SELECT * FROM v_popular_cars LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        totalRevenue,
        bookings: bookingCounts[0],
        fleet: carCounts[0],
        users: userCounts[0],
        monthlyRevenue,
        topCars
      }
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/users
async function getUsersList(req, res, next) {
  try {
    const users = await query(
      `SELECT
        u.id,
        u.full_name,
        u.email,
        u.role,
        u.phone,
        u.address,
        u.created_at,
        COUNT(b.id) AS total_bookings
       FROM users u
       LEFT JOIN bookings b ON u.id = b.user_id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboardStats,
  getUsersList
};
