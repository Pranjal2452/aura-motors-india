/**
 * Microservice: Payment & Billing Service
 * Port: 5004
 * Responsibilities: Payment processing (UPI/Card/NetBanking), settlement records, invoice audits.
 */
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const paymentRoutes = require('../routes/paymentRoutes');
const { notFoundHandler, errorHandler } = require('../middleware/errorHandler');

const app = express();
const PORT = process.env.PAYMENT_SERVICE_PORT || 5004;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'Payment & Billing Microservice',
    status: 'healthy',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount routes at both /api/payments and /
app.use('/api/payments', paymentRoutes);
app.use('/', paymentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[PAYMENT-SERVICE] Running on port ${PORT}`);
  });
}

module.exports = app;
