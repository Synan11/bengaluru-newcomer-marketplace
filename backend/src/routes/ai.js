const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { optionalAuth, authenticateToken } = require('../middleware/auth');

// Public/Optional auth for chatting with the assistant
router.post('/chat', optionalAuth, aiController.chat);

// Agent status & tools discovery
router.get('/status', aiController.getStatus);

// Booking confirmation requires authentication as per security rules
router.post('/confirm-booking', authenticateToken, aiController.confirmBooking);

module.exports = router;
