const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth.middleware');
const {
  uploadMaterial,
  listMaterials,
  getMaterialDetail,
  generateMaterialQuiz,
  deleteMaterial,
  testDiagnostics,
  debugUpload
} = require('../controllers/study.controller');

const router = express.Router();

// Ensure local uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File validation
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.pptx', '.docx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, PPTX, DOCX, and TXT files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Protect all routes with auth middleware
router.use(protect);

router.get('/test', testDiagnostics);
router.post('/debug-upload', upload.single('file'), debugUpload);

router.post('/upload', upload.single('file'), uploadMaterial);
router.get('/list', listMaterials);
router.get('/detail/:id', getMaterialDetail);
router.post('/generate-quiz/:id', generateMaterialQuiz);
router.delete('/:id', deleteMaterial);

module.exports = router;
