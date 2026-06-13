const mongoose = require('mongoose');

const TopicPerformanceSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  correct: { type: Number, required: true },
  total: { type: Number, required: true },
});

const QuizAttemptSchema = new mongoose.Schema({
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  answers: { type: Map, of: String, default: {} },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  accuracy: { type: Number, required: true },
  timeSpentSeconds: { type: Number, required: true },
  topicPerformance: [TopicPerformanceSchema],
  strongTopics: [{ type: String }],
  weakTopics: [{ type: String }],
  aiFeedback: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('QuizAttempt', QuizAttemptSchema);
