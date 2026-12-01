/**
 * Review Controller
 * Handles verified ratings and customer feedback.
 */
const { query } = require('../config/db');

// GET /api/reviews/car/:carId
async function getCarReviews(req, res, next) {
  try {
    const { carId } = req.params;

    const reviews = await query(
      `SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        u.id AS user_id,
        u.full_name AS customer_name
      FROM reviews r
      INNER JOIN users u ON r.user_id = u.id
      WHERE r.car_id = ?
      ORDER BY r.created_at DESC`,
      [carId]
    );

    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/reviews
// Creates a customer review
async function createReview(req, res, next) {
  try {
    const { car_id, booking_id, rating, comment } = req.body;
    const userId = req.user.id;

    if (!car_id || !rating) {
      return res.status(400).json({
        success: false,
        error: 'Car ID and star rating (1 to 5) are required.'
      });
    }

    const numRating = parseInt(rating, 10);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        error: 'Rating must be an integer between 1 and 5.'
      });
    }

    // Check if user has already reviewed this booking if booking_id provided
    if (booking_id) {
      const existing = await query(
        'SELECT id FROM reviews WHERE user_id = ? AND booking_id = ?',
        [userId, booking_id]
      );
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'You have already submitted a review for this reservation.'
        });
      }
    }

    const result = await query(
      `INSERT INTO reviews (user_id, car_id, booking_id, rating, comment)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, car_id, booking_id || null, numRating, comment ? comment.trim() : null]
    );

    res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been published.',
      reviewId: result.insertId
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCarReviews,
  createReview
};
