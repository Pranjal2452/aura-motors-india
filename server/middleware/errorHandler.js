/**
 * Centralized Error Handling Middleware
 * Catches asynchronous errors and formats standard JSON error responses.
 */

// 404 Not Found Handler for unmatched routes
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    error: `Cannot ${req.method} ${req.originalUrl} - Route not found`
  });
}

// Global Exception & Database Error Handler
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[SERVER ERROR]:', err);

  // MySQL Trigger Error (SQLSTATE 45000: User-defined business rule failure like double booking)
  if (err.sqlState === '45000' || (err.message && err.message.includes('Integrity Error'))) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Integrity conflict: This vehicle is already reserved for the chosen dates.'
    });
  }

  // MySQL Duplicate Key Error (e.g. duplicate email or license plate)
  if (err.code === 'ER_DUP_ENTRY') {
    let field = 'record';
    if (err.message.includes('uq_users_email')) field = 'Email address';
    if (err.message.includes('uq_cars_license_plate')) field = 'License plate';
    if (err.message.includes('uq_categories_name')) field = 'Category name';
    return res.status(409).json({
      success: false,
      error: `Conflict: A ${field} with this value already exists.`
    });
  }

  // MySQL Foreign Key Constraint Failure
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      success: false,
      error: 'Foreign key constraint violation: Referenced entity does not exist or has dependent records.'
    });
  }

  // Check Constraint Violation
  if (err.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({
      success: false,
      error: 'Data validation failed: Value violates database business constraints.'
    });
  }

  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || 'An unexpected internal server error occurred.'
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
