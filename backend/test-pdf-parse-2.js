const pdfParse = require('pdf-parse');
console.log('Keys:', Object.keys(pdfParse));
try {
  const parser = new pdfParse.PDFParse();
  console.log('Parser instance:', parser);
} catch (e) {
  console.error(e);
}
