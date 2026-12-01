/**
 * Authentication & Authorization Middleware
 * Verifies JWT tokens and enforces Role-Based Access Control (RBAC).
 */
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

// Middleware: Authenticate JWT Token
async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authentication token missing or malformed. Please log in.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'car_rental_jwt_secret_college_project_2026_secure_key');

    // Fetch user from DB to verify existence and get latest role
    const users = await query(
      'SELECT id, full_name, email, role, phone, address FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!users || users.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'User account no longer exists.'
      });
    }

    req.user = users[0];
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Session expired. Please log in again.'
      });
    }
    return res.status(401).json({
      success: false,
      error: 'Invalid authentication token.'
    });
  }
}

// Middleware: Optional Authentication (attaches req.user if token present, does not reject if missing)
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'car_rental_jwt_secret_college_project_2026_secure_key');
      const users = await query(
        'SELECT id, full_name, email, role, phone FROM users WHERE id = ?',
        [decoded.id]
      );
      if (users && users.length > 0) {
        req.user = users[0];
      }
    }
  } catch {
    // Ignore invalid token in optional auth
  }
  next();
}

// Middleware: Require Admin Role
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Access denied: Administrator privileges required.'
    });
  }
  next();
}

// Middleware: Require Customer or Admin Role
function requireCustomer(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Please log in to perform this action.'
    });
  }
  next();
}

module.exports = {
  verifyToken,
  optionalAuth,
  requireAdmin,
  requireCustomer
};
