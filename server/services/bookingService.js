/**
 * Microservice: Booking & Reservation Service
 * Port: 5003
 * Responsibilities: Reservation lifecycle, date collision prevention, dynamic day pricing, cancellations.
 */
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const bookingRoutes = require('../routes/bookingRoutes');
const { notFoundHandler, errorHandler } = require('../middleware/errorHandler');

const app = express();
const PORT = process.env.BOOKING_SERVICE_PORT || 5003;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'Booking & Rental Reservation Microservice',
    status: 'healthy',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount routes at both /api/bookings and /
app.use('/api/bookings', bookingRoutes);
app.use('/', bookingRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[BOOKING-SERVICE] Running on port ${PORT}`);
  });
}

module.exports = app;
