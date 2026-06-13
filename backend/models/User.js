const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  quizzesAttempted: {
    type: Number,
    default: 0,
  },
  averageScore: {
    type: Number, // Stores average accuracy/score percentage (0-100)
    default: 0,
  },
  streak: {
    type: Number,
    default: 0,
  },
  lastQuizAttemptAt: {
    type: Date,
  },
  resetPasswordToken: {
    type: String,
    default: null,
  },
  resetPasswordExpires: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', UserSchema);
