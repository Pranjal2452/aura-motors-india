/**
 * Microservice: Review & Ratings Service
 * Port: 5005
 * Responsibilities: Vehicle customer reviews, rating aggregations, feedback submission.
 */
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const reviewRoutes = require('../routes/reviewRoutes');
const { notFoundHandler, errorHandler } = require('../middleware/errorHandler');

const app = express();
const PORT = process.env.REVIEW_SERVICE_PORT || 5005;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'Review & Ratings Microservice',
    status: 'healthy',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount routes at both /api/reviews and /
app.use('/api/reviews', reviewRoutes);
app.use('/', reviewRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[REVIEW-SERVICE] Running on port ${PORT}`);
  });
}

module.exports = app;
