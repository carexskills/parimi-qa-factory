#!/usr/bin/env node
// Classify a Playwright JSON report: which tests failed, and whether any failure
// is an assertion on a BR-ID (a suspected app defect, never healed).
// Usage: node scripts/classify-run.cjs <results.json>
// Prints { failed: [{file, title, brIds}], appDefect, defectBrIds } and exits 1 on any failure.

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const reportPath = process.argv[2];
if (!reportPath || !fs.existsSync(reportPath)) {
  console.error(`classify-run: report not found: ${reportPath}`);
  process.exit(2);
}

const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const brPattern = /BR-[A-Z]+-\d{2}/g;

function specBrIds(file) {
  // The JSON report's suite.file is relative to testDir (tests/), not the repo
  // root: 'booking/foo.spec.ts', not 'tests/booking/foo.spec.ts'. Run
  // 46612037929's defect spec failed deterministically yet classified as
  // appDefect=false because the header lookup never resolved. Try both roots.
  const candidates = [path.join(root, file), path.join(root, 'tests', file)];
  const absolute = candidates.find((candidate) => fs.existsSync(candidate));
  if (!absolute) return [];
  const header = fs.readFileSync(absolute, 'utf8').split('\n').find((line) => line.trim() !== '') || '';
  return header.match(brPattern) || [];
}

const failed = [];
for (const suite of report.suites || []) {
  walk(suite);
}
function walk(suite) {
  for (const spec of suite.specs || []) {
    const bad = (spec.tests || []).some((t) => (t.results || []).some((r) => r.status === 'failed' || r.status === 'timedOut'));
    if (bad) {
      const titleBr = spec.title.match(brPattern) || [];
      failed.push({ file: suite.file, title: spec.title, brIds: [...new Set([...titleBr, ...specBrIds(suite.file)])] });
    }
  }
  for (const child of suite.suites || []) walk(child);
}

const defectBrIds = [...new Set(failed.flatMap((f) => f.brIds))];
const result = { failed, appDefect: defectBrIds.length > 0, defectBrIds };
console.log(JSON.stringify(result, null, 2));
process.exit(failed.length ? 1 : 0);
