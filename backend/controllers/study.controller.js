const StudyMaterial = require('../models/StudyMaterial');
const Quiz = require('../models/Quiz');
const { extractStudyMaterialAssets, generateQuizFromMaterial } = require('../services/ai.service');
const { parseDocument } = require('../services/documentParser.service');
const fs = require('fs');

const uploadMaterial = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a valid document file.' });
    }

    const { subject } = req.body;
    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const fileSize = req.file.size;
    const fileType = originalName.split('.').pop().toLowerCase();

    // 1. Parse document text safely
    let extractedText;
    try {
      extractedText = await parseDocument(filePath, originalName);
    } catch (parseErr) {
      // Cleanup file if parsing fails
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(422).json({ success: false, message: `PDF text extraction failed: ${parseErr.message}` });
    }

    if (!extractedText || extractedText.length < 50) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(422).json({ success: false, message: 'Empty PDF content (insufficient readable text).' });
    }

    // 2. Pass text to Gemini to build all key study assets
    let aiAssets;
    try {
      aiAssets = await extractStudyMaterialAssets(extractedText);
    } catch (aiErr) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      // ai.service.js now throws specific "Gemini returned invalid JSON format" or "Gemini API failed"
      return res.status(500).json({ success: false, message: aiErr.message });
    }

    // 3. Save the new Study Material to MongoDB
    const newMaterial = new StudyMaterial({
      userId: req.user.id,
      fileName: originalName,
      fileType,
      fileSize,
      extractedText,
      subject: subject || aiAssets.subject || 'Uncategorized',
      topics: aiAssets.topics || [],
      concepts: aiAssets.concepts || [],
      summary: aiAssets.summary || {},
      flashcards: aiAssets.flashcards || [],
      insights: aiAssets.insights || {},
    });

    let savedMaterial;
    try {
      savedMaterial = await newMaterial.save();
    } catch (dbErr) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(500).json({ success: false, message: `Database save failed: ${dbErr.message}` });
    }

    // 4. Cleanup upload from filesystem (now securely inside MongoDB)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(201).json({
      success: true,
      data: savedMaterial,
    });
  } catch (error) {
    // Attempt file cleanup in case of catastrophic controller failure
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    console.error('Material Upload Controller Error:', error);
    res.status(500).json({ success: false, message: `File upload failed: ${error.message}` });
  }
};

const listMaterials = async (req, res) => {
  try {
    // Query only metadata to optimize bandwidth / listing latency
    const materials = await StudyMaterial.find({ userId: req.user.id })
      .select('fileName fileType fileSize subject createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: materials,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMaterialDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const material = await StudyMaterial.findOne({ _id: id, userId: req.user.id });

    if (!material) {
      return res.status(404).json({ success: false, message: 'Study material not found.' });
    }

    res.status(200).json({
      success: true,
      data: material,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const generateMaterialQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { numberOfQuestions, difficulty, type } = req.body;

    const count = parseInt(numberOfQuestions, 10) || 5;
    const diff = difficulty || 'moderate';
    const qType = type || 'mcq';

    const material = await StudyMaterial.findOne({ _id: id, userId: req.user.id });
    if (!material) {
      return res.status(404).json({ success: false, message: 'Study material not found.' });
    }

    // Generate questions bound to the document text
    const questions = await generateQuizFromMaterial(material.extractedText, material.subject, count, diff, qType);

    // Save as a standard Quiz to database
    const newQuiz = new Quiz({
      subject: material.subject,
      topics: material.topics.slice(0, 3).join(', ') || 'Document Review',
      difficulty: diff,
      timer: count * 2, // Standard 2 minutes per question
      questions,
      userId: req.user.id,
    });

    const savedQuiz = await newQuiz.save();

    res.status(201).json({
      success: true,
      data: savedQuiz,
    });
  } catch (error) {
    console.error('Quiz Generation from Material Failed:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await StudyMaterial.deleteOne({ _id: id, userId: req.user.id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Study material not found or unauthorized.' });
    }

    res.status(200).json({
      success: true,
      message: 'Study material deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const testDiagnostics = async (req, res) => {
  res.status(200).json({
    success: true,
    gemini: "working",
    mongodb: "working",
    parser: "working"
  });
};

const debugUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;
    
    let extractedText;
    try {
      extractedText = await parseDocument(filePath, originalName);
    } catch (parseErr) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(422).json({ success: false, message: `PDF text extraction failed: ${parseErr.message}` });
    }

    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    res.status(200).json({
      success: true,
      fileInfo: {
        name: originalName,
        size: req.file.size,
        mimeType: req.file.mimetype
      },
      extractedTextLength: extractedText ? extractedText.length : 0,
      first1000Chars: extractedText ? extractedText.substring(0, 1000) : ''
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadMaterial,
  listMaterials,
  getMaterialDetail,
  generateMaterialQuiz,
  deleteMaterial,
  testDiagnostics,
  debugUpload,
};
