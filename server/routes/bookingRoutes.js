const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

// Customer protected endpoints
router.post('/', verifyToken, bookingController.createBooking);
router.get('/my', verifyToken, bookingController.getMyBookings);
router.get('/:id', verifyToken, bookingController.getBookingById);
router.post('/:id/cancel', verifyToken, bookingController.cancelBooking);

// Admin-only booking endpoints
router.get('/', verifyToken, requireAdmin, bookingController.getAllBookings);
router.put('/:id/status', verifyToken, requireAdmin, bookingController.updateBookingStatus);

module.exports = router;
