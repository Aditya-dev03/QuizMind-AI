const fs = require('fs');
const pdfParse = require('pdf-parse');
const officeParser = require('officeparser');

/**
 * Extracts plain text from document uploads.
 * Supports PDF, DOCX, PPTX, and TXT.
 * @param {string} filePath - Absolute or relative path to the file.
 * @param {string} originalName - Original filename to determine the extension fallback.
 * @returns {Promise<string>} Plain text content extracted.
 */
const parseDocument = async (filePath, originalName) => {
  const extension = originalName.split('.').pop().toLowerCase();
  
  if (!fs.existsSync(filePath)) {
    throw new Error('Upload file does not exist on disk.');
  }

  try {
    switch (extension) {
      case 'txt': {
        const text = await fs.promises.readFile(filePath, 'utf8');
        return text.trim();
      }
      
      case 'pdf': {
        const fileBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(fileBuffer);
        return data.text.trim();
      }

      case 'docx':
      case 'pptx': {
        // officeparser parsePromise extracts DOCX, PPTX directly
        const text = await officeParser.parsePromise(filePath);
        return text.trim();
      }
      
      case 'doc':
      case 'ppt':
        throw new Error('Legacy .doc and .ppt formats are not supported. Please convert them to .docx or .pptx.');

      default:
        // Try parsing as raw plain text if we cannot identify extension
        const rawText = await fs.promises.readFile(filePath, 'utf8');
        return rawText.trim();
    }
  } catch (error) {
    console.error(`Error parsing file of type ${extension}:`, error);
    throw new Error(`Failed to parse document: ${error.message || error}`);
  }
};

module.exports = {
  parseDocument,
};
