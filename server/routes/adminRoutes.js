const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

// All routes here strictly require Admin authentication
router.use(verifyToken, requireAdmin);

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getUsersList);

module.exports = router;
