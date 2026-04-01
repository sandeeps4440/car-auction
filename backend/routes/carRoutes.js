const express = require('express');
const router = express.Router();
const { getAllCars, addCar, getCarById } = require('../controllers/carController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/', getAllCars);
router.get('/:id', getCarById);
router.post('/', authMiddleware, adminMiddleware, addCar);

module.exports = router;
