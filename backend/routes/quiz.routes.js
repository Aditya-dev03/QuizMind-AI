const express = require('express');
const router = express.Router();

const rateLimit = require('express-rate-limit');

const {
  generateQuiz,
  submitQuiz
} = require('../controllers/quiz.controller');

const {
  optionalAuth
} = require('../middleware/auth.middleware');

// Rate limiter — skip OPTIONS preflight so CORS headers are never blocked
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
  skip: (req) => req.method === 'OPTIONS',
});

// DEBUG middleware
router.use((req, res, next) => {
  console.log("Quiz Route Hit:", req.method, req.originalUrl);
  next();
});

router.post(
  '/generate',
  apiLimiter,
  optionalAuth,
  generateQuiz
);

router.post(
  '/submit',
  apiLimiter,
  optionalAuth,
  submitQuiz
);

module.exports = router;