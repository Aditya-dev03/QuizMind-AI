const mongoose = require('mongoose');

const OptionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
});

const QuestionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
  options: [OptionSchema],
  correctOptionId: { type: String, required: true },
  explanation: { type: String },
  topic: { type: String, required: true }
});

const QuizSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  topics: { type: String, required: true },
  difficulty: { type: String, required: true, enum: ['easy', 'moderate', 'hard', 'mixed'] },
  timer: { type: Number },
  questions: [QuestionSchema],
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Quiz', QuizSchema);
