/**
 * Microservice: Admin Operations & Analytics Service
 * Port: 5006
 * Responsibilities: Fleet statistics, KPI analytics, user roster management, revenue reports.
 */
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const adminRoutes = require('../routes/adminRoutes');
const { notFoundHandler, errorHandler } = require('../middleware/errorHandler');

const app = express();
const PORT = process.env.ADMIN_SERVICE_PORT || 5006;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'Admin Operations & Analytics Microservice',
    status: 'healthy',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount routes at both /api/admin and /
app.use('/api/admin', adminRoutes);
app.use('/', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[ADMIN-SERVICE] Running on port ${PORT}`);
  });
}

module.exports = app;
