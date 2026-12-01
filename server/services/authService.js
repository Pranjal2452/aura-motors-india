/**
 * Microservice: Auth & User Profile Service
 * Port: 5001
 * Responsibilities: User registration, login, JWT issuance, profile updates.
 */
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const authRoutes = require('../routes/authRoutes');
const { notFoundHandler, errorHandler } = require('../middleware/errorHandler');

const app = express();
const PORT = process.env.AUTH_SERVICE_PORT || 5001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'Auth & Driver Profile Microservice',
    status: 'healthy',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount routes at both /api/auth and / for flexible gateway routing
app.use('/api/auth', authRoutes);
app.use('/', authRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[AUTH-SERVICE] Running on port ${PORT}`);
  });
}

module.exports = app;
