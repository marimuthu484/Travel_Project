// Booking routes
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { body } = require('express-validator');

// Validation rules
const bookingValidation = [
  body('pickupLocation.address').notEmpty().withMessage('Pickup address is required'),
  body('pickupLocation.lat').isNumeric().withMessage('Valid pickup latitude is required'),
  body('pickupLocation.lng').isNumeric().withMessage('Valid pickup longitude is required'),
  body('dropLocation.address').notEmpty().withMessage('Drop address is required'),
  body('dropLocation.lat').isNumeric().withMessage('Valid drop latitude is required'),
  body('dropLocation.lng').isNumeric().withMessage('Valid drop longitude is required'),
  body('vehicleType').isIn(['car', 'auto', 'van']).withMessage('Valid vehicle type is required'),
  body('scheduledTime').isISO8601().withMessage('Valid scheduled time is required')
];

// Routes
router.post('/', authMiddleware, roleMiddleware('user'), bookingValidation, bookingController.createBooking);
router.get('/user', authMiddleware, roleMiddleware('user'), bookingController.getUserBookings);
router.get('/:id', authMiddleware, bookingController.getBookingDetails);
router.post('/:id/rate', authMiddleware, roleMiddleware('user'), bookingController.rateBooking);
router.post('/:id/cancel', authMiddleware, bookingController.cancelBooking);

module.exports = router;
