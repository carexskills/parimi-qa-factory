#!/usr/bin/env node
// Flaky gate: every new or changed spec on this branch passes 3 times in a row.
// Usage: node scripts/flaky-check.cjs [base-ref] [--only spec1 spec2 ...] [--out FILE]
//
// With --out, writes a triage JSON alongside the usual console output:
//   { specs: [{file, passedCount, total, verdict}], failures, deterministic, flaky,
//     appDefect, defectBrIds }
// verdict: green (3/3), deterministic (0/3 - candidate app defect), flaky (1-2/3).
// Deterministic failures are classified through scripts/classify-run.cjs so a
// BR-ID assertion failing 3/3 routes to the app-defect report path (a Bug
// ticket), never to the healer.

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

// Count repeat outcomes from a Playwright JSON report: with --repeat-each=3 the
// report carries one spec whose tests array holds one entry per repeat.
function countRepeats(reportPath) {
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  let okCount = 0;
  let total = 0;
  function walk(suite) {
    for (const spec of suite.specs || []) {
      for (const t of spec.tests || []) {
        total += 1;
        const rs = t.results || [];
        if (rs.some((r) => r.status === 'passed') && !rs.some((r) => r.status === 'failed' || r.status === 'timedOut')) okCount += 1;
      }
    }
    for (const child of suite.suites || []) walk(child);
  }
  for (const suite of report.suites || []) walk(suite);
  return { okCount, total };
}

console.log(`flaky-check: ${changed.length} spec(s), each must pass 3 times in a row (no retries):`);
const specs = [];
for (const file of changed) {
  process.stdout.write(`- ${file}: `);
  const resultsJson = path.join(tmp, `${path.basename(file, '.spec.ts')}.json`);
  // No --reporter on the command line: it would REPLACE the config's reporter
  // list and drop the JSON report playwright.config.ts wires to
  // PLAYWRIGHT_JSON_REPORT (run 46591737141 classified every failing spec 0/3
  // deterministic because countRepeats never got a report).
  const result = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['playwright', 'test', file, '--repeat-each=3', '--retries=0'],
    { cwd: root, encoding: 'utf8', env: { ...process.env, PLAYWRIGHT_JSON_REPORT: resultsJson } },
  );
  let passedCount = result.status === 0 ? 3 : 0;
  let total = 3;
  try {
    const counts = countRepeats(resultsJson);
    if (counts.total > 0) ({ okCount: passedCount, total } = counts);
  } catch {
    // No usable JSON report: fall back to the exit code (0 = 3/3, else 0/3 unknown split).
  }
  const verdict = passedCount === total ? 'green' : passedCount === 0 ? 'deterministic' : 'flaky';
  if (result.status === 0) {
    process.stdout.write('3/3 passed\n');
  } else {
    process.stdout.write('FAILED\n');
    console.error((result.stdout || '').split('\n').slice(-40).join('\n'));
  }
  specs.push({ file, passedCount, total, verdict, resultsJson });
}

const failures = specs.filter((s) => s.verdict !== 'green').map((s) => s.file);
const flaky = specs.filter((s) => s.verdict === 'flaky').map((s) => s.file);
const deterministic = [];

// Deterministic failures (0/3) may be the app breaking a business rule. Reuse the
// exact classifier the test loop uses so the verdict can never diverge.
for (const s of specs.filter((x) => x.verdict === 'deterministic')) {
  let brIds = [];
  try {
    const classified = spawnSync(process.execPath, [path.join(root, 'scripts', 'classify-run.cjs'), s.resultsJson], { cwd: root, encoding: 'utf8' });
    const parsed = JSON.parse(classified.stdout || '{}');
    brIds = parsed.defectBrIds || [];
  } catch {
    // Unclassifiable: treat as having no BR-IDs (a broken test, not an app defect).
  }
  deterministic.push({ file: s.file, brIds });
}
const defectBrIds = [...new Set(deterministic.flatMap((d) => d.brIds))];
const appDefect = defectBrIds.length > 0;

const summary = {
  specs: specs.map(({ file, passedCount, total, verdict }) => ({ file, passedCount, total, verdict })),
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
  console.error(`flaky-check: deterministic (0/3): ${deterministic.map((d) => `${d.file}${d.brIds.length ? ' [' + d.brIds.join(',') + ']' : ''}`).join(', ')}`);
}
if (flaky.length) {
  console.error(`flaky-check: intermittent (1-2/3): ${flaky.join(', ')}`);
}
if (appDefect) {
  console.error(`flaky-check: deterministic failures carry BR-IDs (${defectBrIds.join(', ')}); routing to the app-defect report path, not the healer.`);
}
process.exit(1);
