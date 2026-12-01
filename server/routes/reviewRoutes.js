const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { verifyToken } = require('../middleware/auth');

// Public route to view reviews for a car
router.get('/car/:carId', reviewController.getCarReviews);

// Protected route for customers to submit reviews
router.post('/', verifyToken, reviewController.createReview);

module.exports = router;
