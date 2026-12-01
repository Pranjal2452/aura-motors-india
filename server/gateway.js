/**
 * API Gateway - Unified Entry Point & Reverse Proxy
 * Port: 5000
 * Directs traffic to individual domain microservices via http-proxy-middleware.
 */
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Microservice Port Registry
const SERVICES = {
  auth: { name: 'Auth & Profile Service', port: process.env.AUTH_SERVICE_PORT || 5001, route: '/api/auth' },
  fleet: { name: 'Fleet & Catalog Service', port: process.env.FLEET_SERVICE_PORT || 5002, route: '/api/cars' },
  booking: { name: 'Booking & Rental Service', port: process.env.BOOKING_SERVICE_PORT || 5003, route: '/api/bookings' },
  payment: { name: 'Payment & Billing Service', port: process.env.PAYMENT_SERVICE_PORT || 5004, route: '/api/payments' },
  review: { name: 'Review & Ratings Service', port: process.env.REVIEW_SERVICE_PORT || 5005, route: '/api/reviews' },
  admin: { name: 'Admin Operations Service', port: process.env.ADMIN_SERVICE_PORT || 5006, route: '/api/admin' }
};

// CORS setup for Vite frontend
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Helper to check individual microservice health
function checkServiceHealth(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/health`, { timeout: 1500 }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: 'UP', statusCode: res.statusCode, data: parsed });
        } catch {
          resolve({ status: 'UP', statusCode: res.statusCode });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ status: 'DOWN', error: err.message });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ status: 'TIMEOUT' });
    });
  });
}

// ============================================================================
// 1. GATEWAY HEALTH & MONITORING ENDPOINTS
// ============================================================================
app.get('/api/health', async (req, res) => {
  const serviceChecks = await Promise.all(
    Object.entries(SERVICES).map(async ([key, svc]) => {
      const result = await checkServiceHealth(svc.port);
      return {
        id: key,
        name: svc.name,
        port: svc.port,
        route: svc.route,
        status: result.status,
        details: result.data || null
      };
    })
  );

  const allUp = serviceChecks.every(s => s.status === 'UP');

  res.status(allUp ? 200 : 207).json({
    status: allUp ? 'healthy' : 'degraded',
    architecture: 'Microservices (6 Domain Services + API Gateway)',
    gateway: {
      name: 'AURA Motors API Gateway',
      port: PORT,
      status: 'UP',
      uptime: process.uptime()
    },
    services: serviceChecks,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/services', (req, res) => {
  res.json({
    architecture: 'Decoupled Microservices',
    gateway: `http://localhost:${PORT}`,
    services: SERVICES
  });
});

// ============================================================================
// 2. REVERSE PROXY ROUTING TO DOMAIN MICROSERVICES
// ============================================================================

// Static Car Photos served via Fleet Microservice
app.use('/cars', createProxyMiddleware({
  target: `http://127.0.0.1:${SERVICES.fleet.port}`,
  changeOrigin: true
}));

// Route 1: Auth Service (Port 5001)
app.use('/api/auth', createProxyMiddleware({
  target: `http://127.0.0.1:${SERVICES.auth.port}`,
  changeOrigin: true
}));

// Route 2: Fleet / Inventory Service (Port 5002)
app.use('/api/cars', createProxyMiddleware({
  target: `http://127.0.0.1:${SERVICES.fleet.port}`,
  changeOrigin: true
}));

// Route 3: Booking Service (Port 5003)
app.use('/api/bookings', createProxyMiddleware({
  target: `http://127.0.0.1:${SERVICES.booking.port}`,
  changeOrigin: true
}));

// Route 4: Payment Service (Port 5004)
app.use('/api/payments', createProxyMiddleware({
  target: `http://127.0.0.1:${SERVICES.payment.port}`,
  changeOrigin: true
}));

// Route 5: Review Service (Port 5005)
app.use('/api/reviews', createProxyMiddleware({
  target: `http://127.0.0.1:${SERVICES.review.port}`,
  changeOrigin: true
}));

// Route 6: Admin Operations Service (Port 5006)
app.use('/api/admin', createProxyMiddleware({
  target: `http://127.0.0.1:${SERVICES.admin.port}`,
  changeOrigin: true
}));

// 404 for unmapped gateway routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Gateway Route Not Found: ${req.method} ${req.originalUrl}`,
    hint: 'Verify the endpoint matches registered microservice routes in /api/services.'
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`  AURA MOTORS API GATEWAY running on http://localhost:${PORT}`);
    console.log(`  Architecture: Microservices Reverse Proxy`);
    console.log(`=======================================================`);
  });
}

module.exports = app;
