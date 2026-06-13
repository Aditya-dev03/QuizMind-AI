const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

async function runTest() {
  console.log('pdf-parse import:', pdfParse);
  console.log('typeof pdfParse:', typeof pdfParse);

  const testPdfPath = path.join(__dirname, 'node_modules/pdf-parse/test/data/05-versions-space.pdf');
  
  if (!fs.existsSync(testPdfPath)) {
    console.error('Test PDF not found at', testPdfPath);
    return;
  }

  const pdfBuffer = fs.readFileSync(testPdfPath);

  try {
    console.log('Parsing PDF...');
    const data = await pdfParse(pdfBuffer);
    
    console.log('--- Extraction Successful ---');
    console.log('Extracted text length:', data.text.length);
    console.log('First 500 characters:');
    console.log(data.text.substring(0, 500));
  } catch (err) {
    console.error('Extraction failed:', err);
  }
}

runTest();
