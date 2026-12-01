/**
 * Payment Controller
 * Manages simulated mock payments, transaction lookup, and status checks.
 */
const { query } = require('../config/db');

// GET /api/payments/:bookingId
async function getPaymentByBooking(req, res, next) {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    let sql = `
      SELECT
        p.*,
        b.booking_code,
        b.user_id,
        b.total_amount AS booking_amount
      FROM payments p
      INNER JOIN bookings b ON p.booking_id = b.id
      WHERE p.booking_id = ?
    `;
    const params = [bookingId];

    if (!isAdmin) {
      sql += ' AND b.user_id = ?';
      params.push(userId);
    }

    const payments = await query(sql, params);

    if (payments.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Payment record not found or access denied.'
      });
    }

    res.json({
      success: true,
      data: payments[0]
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/payments/mock-checkout
// Standalone mock payment verification simulator for checkout modal
async function simulatePayment(req, res, next) {
  try {
    const { card_number, card_expiry, card_cvc, amount } = req.body;

    if (!card_number || !card_expiry || !card_cvc || !amount) {
      return res.status(400).json({
        success: false,
        error: 'Missing payment information.'
      });
    }

    // Clean card number
    const cleanNumber = card_number.replace(/\s+/g, '');
    const lastFour = cleanNumber.slice(-4) || '4242';

    // Mock instant successful payment response
    const transactionId = `TXN-SIM-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;

    res.json({
      success: true,
      message: 'Payment authorized and captured successfully.',
      transactionId,
      cardLastFour: lastFour,
      amount: parseFloat(amount),
      status: 'completed',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPaymentByBooking,
  simulatePayment
};
