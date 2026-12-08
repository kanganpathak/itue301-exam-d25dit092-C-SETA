const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const browserExe = fs.existsSync(EDGE_PATH)
  ? EDGE_PATH
  : fs.existsSync(CHROME_PATH)
  ? CHROME_PATH
  : null;

if (!browserExe) {
  console.error('Neither Microsoft Edge nor Google Chrome was found at standard paths.');
  console.error('Open report/report-template.html in a browser and Print -> Save as PDF.');
  process.exit(1);
}

const htmlPath = path.resolve(__dirname, 'report-template.html');
const pdfPath = path.resolve(__dirname, 'D25DIT092_SetA_Report.pdf');
const htmlUrl = pathToFileURL(htmlPath).href;

execFileSync(browserExe, [
  '--headless',
  '--disable-gpu',
  '--no-sandbox',
  `--print-to-pdf=${pdfPath}`,
  htmlUrl,
]);

console.log(`Generated PDF: ${pdfPath}`);
