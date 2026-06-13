const mongoose = require('mongoose');

const FlashcardSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  tag: { type: String, default: 'General' },
});

const ConceptSchema = new mongoose.Schema({
  name: { type: String, required: true },
  importance: { type: String, default: 'Medium' }, // High, Medium, Low
  difficulty: { type: String, default: 'Medium' }, // Hard, Medium, Easy
});

const SummarySchema = new mongoose.Schema({
  overview: { type: String, default: '' },
  keyPoints: [{ type: String }],
  definitions: [{
    term: { type: String },
    definition: { type: String },
  }],
});

const InsightsSchema = new mongoose.Schema({
  examImportance: { type: String, default: '' },
  repeatedKeywords: [{ type: String }],
  conceptDifficultyAnalysis: { type: String, default: '' },
});

const StudyMaterialSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  fileType: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  extractedText: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    default: 'Uncategorized',
  },
  topics: [{
    type: String,
  }],
  concepts: [ConceptSchema],
  summary: SummarySchema,
  flashcards: [FlashcardSchema],
  insights: InsightsSchema,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('StudyMaterial', StudyMaterialSchema);
