const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { verifyToken } = require('../middleware/auth');

// Mock payment simulation
router.post('/simulate', verifyToken, paymentController.simulatePayment);

// Payment audit by booking
router.get('/booking/:bookingId', verifyToken, paymentController.getPaymentByBooking);

module.exports = router;
