require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import routes
const quizRoutes = require('./routes/quiz.routes');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const studyRoutes = require('./routes/study.routes');

const app = express();

// ─── CORS ────────────────────────────────────────────────────────────────────
// Must be registered BEFORE all routes so preflight OPTIONS requests are
// handled immediately and never reach auth / rate-limit middleware.

/*const corsOptions = {
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173',
           'http://localhost:5174', 'http://127.0.0.1:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
*/

const corsOptions = {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));

// Express 5 requires explicit catch-all syntax — '*' is not valid in path-to-regexp v8
app.options('/{*path}', cors(corsOptions));

// ─── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json());

// ─── Database ─────────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-quiz')
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// ─── Temporary test route (verify CORS + server reachability) ─────────────────
app.get('/test', (req, res) => {
  res.json({ success: true });
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'AI Quiz API is running' });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/quiz', quizRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/study', studyRoutes);

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
