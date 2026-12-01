#!/usr/bin/env node
// Rebuild reports/flaky.json from a run's Allure results when the original
// is missing (the Playwright HTML reporter wipes reports/ when it writes its
// own report; the agent job re-copies after the loop, and this script is the
// report job's safety net, e.g. for evidence uploaded before that fix).
//
// Reconstruction rules (matching flaky-check.cjs's output shape):
// - one entry per generated spec: a spec whose tests were run repeatedly
//   (the flaky check's --repeat-each=3; the later full-suite loop adds one
//   more result per test, so generated tests have more results than the
//   seed/smoke suite's one);
// - the flaky-check window is the FIRST repeat window chronologically
//   (results sorted by start, the first `window` runs per test);
// - BR-IDs come from the spec file's header comment (`BR-IDs: BR-...`).
//
// Usage: node scripts/report-inputs.cjs [resultsDir] [testsDir]
// No-op when reports/flaky.json already exists.
const fs = require('node:fs');
const path = require('node:path');

const resultsDir = process.argv[2] || 'allure-results';
const testsDir = process.argv[3] || 'tests';
const outFile = path.join('reports', 'flaky.json');
const WINDOW = 3; // flaky-check's --repeat-each

if (fs.existsSync(outFile)) {
  console.log('reports/flaky.json present; nothing to rebuild.');
  process.exit(0);
}
if (!fs.existsSync(resultsDir)) {
  console.log(`No ${resultsDir}/; cannot rebuild reports/flaky.json.`);
  process.exit(0);
}

// Map every test title to its spec file's BR-IDs.
const brIdsByFile = {};
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.spec\.ts$/.test(entry.name)) {
      const head = fs.readFileSync(full, 'utf8').slice(0, 600);
      const m = head.match(/BR-IDs?:\s*([A-Z0-9,\s.-]+)/i);
      const ids = m ? [...m[1].matchAll(/BR-[A-Z]+-\d+/g)].map((x) => x[0]) : [];
      if (ids.length) brIdsByFile[path.basename(full)] = ids;
    }
  }
})(testsDir);

// Group Allure results by spec file, then by test title.
const byFile = new Map();
for (const name of fs.readdirSync(resultsDir)) {
  if (!name.endsWith('-result.json')) continue;
  let r;
  try { r = JSON.parse(fs.readFileSync(path.join(resultsDir, name), 'utf8')); } catch { continue; }
  const fileLabel = (r.labels || []).find((l) => l.name === 'package' || l.name === 'titlePath');
  if (!fileLabel) continue;
  // package is the dot-joined path ("repo.booking.<file>.spec.ts"),
  // titlePath is " > project > dir/<file>.spec.ts > suite".
  const m = fileLabel.value.match(/([\w-]+\.spec\.ts)$/);
  if (!m) continue;
  const file = m[1];
  if (!byFile.has(file)) byFile.set(file, new Map());
  const byTitle = byFile.get(file);
  if (!byTitle.has(r.name)) byTitle.set(r.name, []);
  byTitle.get(r.name).push({ status: r.status, start: r.start || 0 });
}

const specs = [];
for (const [file, byTitle] of [...byFile.entries()].sort()) {
  const base = path.basename(file);
  const brIds = brIdsByFile[base];
  if (!brIds) continue; // seed/smoke suite: no BR-IDs, not a generated spec
  const tests = [];
  let passedCount = 0;
  let total = 0;
  let repeated = false;
  for (const [title, runs] of byTitle.entries()) {
    runs.sort((a, b) => a.start - b.start);
    if (runs.length > 1) repeated = true;
    const window = runs.slice(0, WINDOW);
    total += window.length;
    passedCount += window.filter((r) => r.status === 'passed').length;
    tests.push({ title, brIds });
  }
  if (!repeated) continue; // ran once: the full-suite loop, not the flaky check
  specs.push({
    file: path.join(testsDir, file),
    passedCount,
    total,
    verdict: passedCount === total ? 'passed' : 'failed',
    tests,
  });
}

if (!specs.length) {
  console.log('No repeated, BR-tagged specs found in the Allure results; leaving reports/flaky.json absent.');
  process.exit(0);
}
fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ specs }, null, 2) + '\n');
const total = specs.reduce((n, s) => n + s.total, 0);
const passed = specs.reduce((n, s) => n + s.passedCount, 0);
console.log(`Rebuilt reports/flaky.json from ${resultsDir}: ${specs.length} specs, ${passed}/${total} runs passed.`);
