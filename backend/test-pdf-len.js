const fs = require('fs');
const pdfParse = require('pdf-parse');
async function run() {
  const buf = fs.readFileSync('node_modules/pdf-parse/test/data/04-valid.pdf');
  const d = await pdfParse(buf);
  console.log(d.text.length);
}
run();
