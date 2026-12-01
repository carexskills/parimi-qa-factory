#!/usr/bin/env node
// Flaky gate: every new or changed spec on this branch passes 3 times in a row.
// Usage: node scripts/flaky-check.cjs [base-ref] [--only spec1 spec2 ...] [--out FILE]
//
// Classification is PER TEST, never per file: a test that fails all 3 repeats
// and carries a BR-ID is a suspected app defect even when its file-mates pass
// (run 46595640176: a file mixing one 0/3 BR-BOOK-03 scenario with two passing
// scenarios was misclassified "flaky" per file and handed to the healer).
//
// With --out, writes a triage JSON alongside the usual console output:
//   { specs: [{file, passedCount, total, verdict, tests: [{title, passed, runs, verdict, brIds}]}],
//     failures, deterministic: [{file, test, brIds}], flaky, appDefect, defectBrIds }
// verdict (per test): green (3/3), deterministic (0/3 - candidate app defect),
// flaky (1-2/3). A spec file's verdict is its worst test's.
// BR-ID extraction reuses scripts/classify-run.cjs on the same report so the
// verdict can never diverge from the classifier the test loop uses.

const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });

const argv = process.argv.slice(2);
const outIdx = argv.indexOf('--out');
const outFile = outIdx >= 0 ? argv[outIdx + 1] : null;
const onlyIdx = argv.indexOf('--only');
const only = onlyIdx >= 0 ? argv.slice(onlyIdx + 1).filter((a) => a.endsWith('.spec.ts')) : null;
const positional = argv.filter((a, i) => !a.startsWith('--') && i !== outIdx + 1 && (onlyIdx < 0 || i < onlyIdx));

let changed;
if (only) {
  changed = only;
} else {
  const base = positional[0] || 'origin/main';
  let mergeBase;
  try {
    mergeBase = git('merge-base', 'HEAD', base).trim();
  } catch {
    console.error(`flaky-check: cannot find merge-base with ${base} (fetch the base branch first).`);
    process.exit(2);
  }
  changed = git('diff', '--name-only', '--diff-filter=AM', `${mergeBase}..HEAD`, '--', 'tests/')
    .split('\n')
    .filter((file) => /\.spec\.ts$/.test(file));
}

if (!changed.length) {
  console.log('flaky-check: no new or changed specs on this branch; nothing to check.');
  process.exit(0);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flaky-'));

// Per-test repeat outcomes from a Playwright JSON report: with --repeat-each=3
// the report carries one spec whose tests array holds one entry per repeat.
// Returns [{title, passed, runs, failures}]: runs = repeats seen, failures =
// the error texts of the failed repeats (for BR-ID evidence).
function testRepeats(reportPath) {
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  const byTitle = new Map();
  function walk(suite) {
    for (const spec of suite.specs || []) {
      for (const t of spec.tests || []) {
        const key = spec.title;
        if (!byTitle.has(key)) byTitle.set(key, { title: key, passed: 0, runs: 0, failures: [] });
        const entry = byTitle.get(key);
        for (const r of t.results || []) {
          entry.runs += 1;
          if (r.status === 'passed') entry.passed += 1;
          if (r.status === 'failed' || r.status === 'timedOut') {
            const texts = (r.errors && r.errors.length ? r.errors.map((e) => e.message || '') : [r.error && r.error.message || '']);
            entry.failures.push(texts.join('\n'));
          }
        }
      }
    }
    for (const child of suite.suites || []) walk(child);
  }
  for (const suite of report.suites || []) walk(suite);
  return [...byTitle.values()];
}

const testVerdict = (t) => (t.runs > 0 && t.passed === t.runs ? 'green' : t.passed === 0 && t.runs > 0 ? 'deterministic' : 'flaky');

console.log(`flaky-check: ${changed.length} spec(s), each test must pass 3 times in a row (no retries):`);
const specs = [];
for (const file of changed) {
  process.stdout.write(`- ${file}: `);
  const resultsJson = path.join(tmp, `${path.basename(file, '.spec.ts')}.json`);
  // No --reporter on the command line: it would REPLACE the config's reporter
  // list and drop the JSON report playwright.config.ts wires to
  // PLAYWRIGHT_JSON_REPORT (run 46591737141 classified every failing spec 0/3
  // deterministic because the repeat counts never got a report).
  const result = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['playwright', 'test', file, '--repeat-each=3', '--retries=0'],
    { cwd: root, encoding: 'utf8', env: { ...process.env, PLAYWRIGHT_JSON_REPORT: resultsJson } },
  );
  let tests = [];
  try {
    tests = testRepeats(resultsJson);
  } catch {
    // No usable JSON report: fall back to the exit code (0 = all green,
    // else one synthetic 0/3 test so the failure is still classified).
    tests = result.status === 0
      ? [{ title: '(whole file)', passed: 3, runs: 3, failures: [] }]
      : [{ title: '(whole file)', passed: 0, runs: 3, failures: [] }];
  }
  for (const t of tests) t.verdict = testVerdict(t);
  const passedCount = tests.reduce((n, t) => n + t.passed, 0);
  const total = tests.reduce((n, t) => n + t.runs, 0);
  const worst = tests.some((t) => t.verdict === 'deterministic') ? 'deterministic'
    : tests.some((t) => t.verdict === 'flaky') ? 'flaky' : 'green';
  if (worst === 'green') {
    process.stdout.write('3/3 passed\n');
  } else {
    process.stdout.write(`FAILED (${tests.filter((t) => t.verdict !== 'green').map((t) => `${t.title} [${t.verdict} ${t.passed}/${t.runs}]`).join('; ')})\n`);
    console.error((result.stdout || '').split('\n').slice(-40).join('\n'));
  }
  specs.push({ file, passedCount, total, verdict: worst, tests, resultsJson });
}

// BR-IDs per deterministic test: reuse the exact classifier the test loop
// uses on the same report, then intersect by test title so a flaky file-mate
// can never donate or hide a BR-ID.
function classify(file, resultsJson) {
  try {
    const classified = spawnSync(process.execPath, [path.join(root, 'scripts', 'classify-run.cjs'), resultsJson], { cwd: root, encoding: 'utf8' });
    return JSON.parse(classified.stdout || '{}').failed || [];
  } catch {
    return [];
  }
}
for (const s of specs) {
  if (!s.tests.some((t) => t.verdict === 'deterministic')) continue;
  const failed = classify(s.file, s.resultsJson);
  for (const t of s.tests) {
    if (t.verdict !== 'deterministic') continue;
    const hit = failed.find((f) => f.title === t.title);
    t.brIds = hit ? hit.brIds : [];
  }
}

const failures = specs.filter((s) => s.verdict !== 'green').map((s) => s.file);
const deterministic = [];
for (const s of specs) {
  for (const t of s.tests.filter((x) => x.verdict === 'deterministic')) {
    deterministic.push({ file: s.file, test: t.title, brIds: t.brIds || [] });
  }
}
const defectBrIds = [...new Set(deterministic.flatMap((d) => d.brIds))];
const appDefect = defectBrIds.length > 0;
// Heal candidates: files whose non-green tests are ALL intermittent. Any
// deterministic failure (defect or broken test) keeps the file out of the
// healer's reach - healing it could hide a real defect.
const flaky = specs
  .filter((s) => s.verdict === 'flaky' && !s.tests.some((t) => t.verdict === 'deterministic'))
  .map((s) => s.file);

const summary = {
  specs: specs.map(({ file, passedCount, total, verdict, tests }) => ({
    file,
    passedCount,
    total,
    verdict,
    tests: tests.map(({ title, passed, runs, verdict, brIds }) => ({ title, passed, runs, verdict, ...(brIds ? { brIds } : {}) })),
  })),
  failures,
  deterministic,
  flaky,
  appDefect,
  defectBrIds,
};
if (outFile) fs.writeFileSync(outFile, JSON.stringify(summary, null, 2));

if (!failures.length) {
  console.log('flaky-check: every new or changed spec passed 3 times in a row.');
  process.exit(0);
}
console.error(`flaky-check: ${failures.length} spec(s) did not pass 3 times in a row.`);
if (deterministic.length) {
  console.error(`flaky-check: deterministic (0/3): ${deterministic.map((d) => `${d.file} :: ${d.test}${d.brIds.length ? ' [' + d.brIds.join(',') + ']' : ''}`).join(', ')}`);
}
if (flaky.length) {
  console.error(`flaky-check: intermittent only (healable): ${flaky.join(', ')}`);
}
if (appDefect) {
  console.error(`flaky-check: deterministic failures carry BR-IDs (${defectBrIds.join(', ')}); routing to the app-defect report path, not the healer.`);
}
process.exit(1);
