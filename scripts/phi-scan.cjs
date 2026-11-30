const fs = require('node:fs');
const path = require('node:path');

const roots = ['logs', 'reports', 'test-results'];
const skipped = new Set(['reports/index.html']);
const ssnPattern = /\b\d{3}-\d{2}-\d{4}\b/g;
const emailPattern = /\b[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.(?:woff2|[A-Z]{2,})\b/gi;
const staticAssetExtension = /\.(?:jpeg|jpg|png|gif|webm|css|js|mjs|map|svg|ico|woff2?)$/i;
const allowedDomain = '@parimipractice.test';
let findings = 0;

function scanFile(file) {
  const relative = path.relative(process.cwd(), file).split(path.sep).join('/');
  if (skipped.has(relative)) return;

  const content = fs.readFileSync(file);
  if (content.includes(0)) return;
  const lines = content.toString('utf8').split(/\r?\n/);

  lines.forEach((line, index) => {
    for (const match of line.matchAll(ssnPattern)) {
      report(relative, index + 1, 'SSN', match.index);
    }
    for (const match of line.matchAll(emailPattern)) {
      if (!isAssetResourcePath(match[0]) && !match[0].toLowerCase().endsWith(allowedDomain)) {
        report(relative, index + 1, 'email', match.index);
      }
    }
  });
}

// Playwright trace artifacts reference screencast frames and resources by
// path, e.g. screencast/page@<32hex>-<timestamp>.jpeg. The email pattern's
// local-part charset includes '/', so these paths match as fake emails.
// Exempt only that shape: a path ('/' present) whose post-@ part is a
// hex/blob id with a static-asset extension. A real address merely ending
// in an asset-like suffix (backup@gmail.com.jpeg) is still reported.
function isAssetResourcePath(value) {
  if (!value.includes('/') || !staticAssetExtension.test(value)) return false;
  const afterAt = value.slice(value.lastIndexOf('@') + 1);
  const withoutExtension = afterAt.replace(staticAssetExtension, '');
  return /^[0-9a-f-]+$/i.test(withoutExtension);
}

function report(file, line, kind) {
  findings += 1;
  console.log(`${file}:${line} ${kind} [REDACTED]`);
}

function walk(directory) {
  if (!fs.existsSync(directory)) return;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else if (entry.isFile()) scanFile(fullPath);
  }
}

for (const root of roots) walk(root);
console.log(`PHI scan: ${findings} findings`);
if (findings !== 0) process.exitCode = 1;
