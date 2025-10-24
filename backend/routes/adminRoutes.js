// Admin routes
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// All admin routes require authentication and admin role
router.use(authMiddleware, roleMiddleware('admin'));

// Routes
router.get('/drivers/pending', adminController.getPendingDrivers);
router.post('/drivers/:id/approve', adminController.approveDriver);
router.post('/drivers/:id/reject', adminController.rejectDriver);
router.get('/drivers/approved', adminController.getApprovedDrivers);
router.get('/users', adminController.getAllUsers);
router.get('/bookings', adminController.getAllBookings);
router.get('/stats', adminController.getDashboardStats);
router.post('/bookings/:id/cancel', adminController.cancelBooking);

module.exports = router;
