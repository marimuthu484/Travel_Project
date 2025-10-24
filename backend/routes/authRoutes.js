// Authentication routes
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { body } = require('express-validator');

// Validation rules
const userValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').isMobilePhone().withMessage('Valid phone number is required')
];

const driverValidation = [
  ...userValidation,
  body('licenseNumber').notEmpty().withMessage('License number is required'),
  body('vehicleType').isIn(['car', 'auto', 'van']).withMessage('Valid vehicle type is required'),
  body('vehicleNumber').notEmpty().withMessage('Vehicle number is required'),
  body('vehicleModel').notEmpty().withMessage('Vehicle model is required')
];

// Routes
router.post('/register/user', userValidation, authController.registerUser);
router.post('/register/driver', driverValidation, authController.registerDriver);
router.post('/login', authController.login);
router.post('/admin/login', authController.adminLogin);

// Add a me route for getting current user info
router.get('/me', authMiddleware, authController.getCurrentUser);

module.exports = router;
