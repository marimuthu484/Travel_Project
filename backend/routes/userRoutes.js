// User routes
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

// Remove role restriction for profile route - all authenticated users can access their profile
router.get('/profile', authMiddleware, userController.getUserProfile);
router.put('/profile', authMiddleware, userController.updateUserProfile);

// User-specific routes
router.get('/history', authMiddleware, userController.getUserHistory);
router.get('/booking/active', authMiddleware, userController.getActiveBooking);

module.exports = router;
