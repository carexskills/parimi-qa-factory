#!/usr/bin/env node
// lint-specs.cjs - structural lint for generated specs.
//
// Catches the inversion class from run 46604178872: a "refusal" spec that
// passed on the defective app and would have failed on the fixed one, because
// its cleanup asserted that the forbidden action succeeded.
//
// Binary checks (any hit fails the run):
//   1. No expect(...) inside a finally { } block. Cleanup must tolerate
//      refusal (accept 2xx/4xx or use a privileged role); an assertion in
//      cleanup turns teardown into an unreviewed test of the app's behavior.
//   2. No expect(...) inside test.afterEach / test.afterAll / test.beforeEach /
//      test.beforeAll hooks, for the same reason.
//   3. No test.use({ trace/screenshot/video: 'off' }). Evidence policy belongs
//      to the factory config (full capture under ALLURE_RESULTS_DIR); a spec
//      that switches it off strips the Allure report of its screenshots.
//
// Usage: node scripts/lint-specs.cjs [dir]   (default: tests)

const fs = require('fs');
const path = require('path');

const root = process.argv[2] || 'tests';
const violations = [];

function* specFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* specFiles(full);
    else if (/\.spec\.ts$/.test(entry.name)) yield full;
  }
}

// Strip line and block comments so matches reflect code, not prose.
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => ' '.repeat(m.length))
    .replace(/\/\/[^\n]*/g, (m) => ' '.repeat(m.length));
}

// Return [start, end) index pairs for the body of every `finally { ... }`
// block and every test.<hook>(async () => { ... }) hook body.
function guardedBodies(src) {
  const bodies = [];
  const openers = [
    { re: /\bfinally\s*\{/g },
    { re: /\btest\.(?:afterEach|afterAll|beforeEach|beforeAll)\s*\(\s*(?:async\s*)?(?:\(\s*\{?[^{}]*\}?\s*\)|[a-zA-Z_$][\w$]*)\s*=>\s*\{/g },
  ];
  for (const { re } of openers) {
    let m;
    while ((m = re.exec(src))) {
      const openBrace = src.indexOf('{', m.index + m[0].length - 1);
      let depth = 0;
      let i = openBrace;
      for (; i < src.length; i++) {
        if (src[i] === '{') depth++;
        else if (src[i] === '}') {
          depth--;
          if (depth === 0) break;
        }
      }
      bodies.push([openBrace + 1, i]);
      re.lastIndex = i + 1;
    }
  }
  return bodies;
}

function lineOf(src, idx) {
  return src.slice(0, idx).split('\n').length;
}

let scanned = 0;
for (const file of specFiles(root)) {
  scanned++;
  const raw = fs.readFileSync(file, 'utf8');
  const src = stripComments(raw);
  const evidenceOff = src.match(/\btest\.use\s*\(\s*\{[^}]*\b(?:trace|screenshot|video)\s*:\s*['"]off['"]/);
  if (evidenceOff) {
    violations.push(
      `${file}:${lineOf(src, evidenceOff.index)} - test.use() switches trace/screenshot/video off. ` +
        'Evidence policy belongs to the factory config; remove the override.'
    );
  }
  for (const [start, end] of guardedBodies(src)) {
    const body = src.slice(start, end);
    const hit = body.search(/\bexpect\s*\(/);
    if (hit !== -1) {
      violations.push(
        `${file}:${lineOf(src, start + hit)} - expect() inside cleanup (finally/hook). ` +
          'Cleanup must tolerate refusal, never assert.'
      );
    }
  }
}

if (violations.length) {
  console.error('Spec lint failed:');
  for (const v of violations) console.error('  ' + v);
  console.error(
    '\nAssertions belong to the scenario. Move this check into the test body, ' +
      'or make cleanup accept refusal (any 2xx/4xx) without expect().'
  );
  process.exit(1);
}
console.log(`Spec lint: ${scanned} spec(s) clean.`);
