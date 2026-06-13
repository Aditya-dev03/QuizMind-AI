const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { signup, login, forgotPassword, resetPassword } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const User = require('../models/User');

// Rate limiting for auth endpoints (signup/login)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 30, // Max 30 requests per IP
  message: 'Too many auth attempts, please try again after 15 minutes'
});

router.post('/signup', authLimiter, signup);
router.post('/login', authLimiter, login);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPassword);

// GET /api/auth/me — validate stored JWT and return current user profile
// Used by AuthContext on page load to restore session from localStorage token
router.get('/me', protect, async (req, res) => {
  try {
    console.log('[AUTH /me] Fetching profile for userId:', req.user.id);
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    console.log('[AUTH /me] Profile found:', user.email);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    console.error('[AUTH /me] Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
