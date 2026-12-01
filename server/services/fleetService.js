/**
 * Microservice: Fleet & Inventory Service
 * Port: 5002
 * Responsibilities: Vehicle catalog, category filters, specifications, static vehicle media.
 */
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const carRoutes = require('../routes/carRoutes');
const { notFoundHandler, errorHandler } = require('../middleware/errorHandler');

const app = express();
const PORT = process.env.FLEET_SERVICE_PORT || 5002;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'Fleet & Vehicle Inventory Microservice',
    status: 'healthy',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Serve static vehicle studio photography
app.use('/cars', express.static(path.join(__dirname, '../../client/public/cars')));

// Mount routes at both /api/cars and /
app.use('/api/cars', carRoutes);
app.use('/', carRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[FLEET-SERVICE] Running on port ${PORT}`);
  });
}

module.exports = app;
