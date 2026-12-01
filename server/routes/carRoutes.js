const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

// Public catalog endpoints
router.get('/', carController.getCars);
router.get('/categories', carController.getCategories);
router.get('/:id', carController.getCarById);

// Admin-only management endpoints
router.post('/', verifyToken, requireAdmin, carController.createCar);
router.put('/:id', verifyToken, requireAdmin, carController.updateCar);
router.delete('/:id', verifyToken, requireAdmin, carController.deleteCar);

module.exports = router;
