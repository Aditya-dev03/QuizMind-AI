const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getDashboardMetrics, getQuizHistory, getProfile, changePassword } = require('../controllers/user.controller');

router.get('/dashboard', protect, getDashboardMetrics);
router.get('/history', protect, getQuizHistory);
router.get('/profile', protect, getProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;
