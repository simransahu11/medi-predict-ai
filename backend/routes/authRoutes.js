const express = require('express');
const { register, login, getProfile, sendLoginOTP, verifyOTP } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/send-otp', sendLoginOTP);
router.post('/verify-otp', verifyOTP);
router.get('/profile', protect, getProfile);
router.get('/me', protect, getProfile);

module.exports = router;
