#!/usr/bin/env node
// Flaky gate: every new or changed spec on this branch passes 3 times in a row.
// Usage: node scripts/flaky-check.cjs [base-ref]   (default: origin/main)

const { execFileSync, spawnSync } = require('node:child_process');

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });

const base = process.argv[2] || 'origin/main';

let mergeBase;
try {
  mergeBase = git('merge-base', 'HEAD', base).trim();
} catch {
  console.error(`flaky-check: cannot find merge-base with ${base} (fetch the base branch first).`);
  process.exit(2);
}

const changed = git('diff', '--name-only', '--diff-filter=AM', `${mergeBase}..HEAD`, '--', 'tests/')
  .split('\n')
  .filter((file) => /\.spec\.ts$/.test(file));

if (!changed.length) {
  console.log('flaky-check: no new or changed specs on this branch; nothing to check.');
  process.exit(0);
}

console.log(`flaky-check: ${changed.length} spec(s), each must pass 3 times in a row (no retries):`);
const failures = [];
for (const file of changed) {
  process.stdout.write(`- ${file}: `);
  const result = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['playwright', 'test', file, '--repeat-each=3', '--retries=0', '--reporter=list'],
    { cwd: root, encoding: 'utf8' },
  );
  if (result.status === 0) {
    process.stdout.write('3/3 passed\n');
  } else {
    process.stdout.write('FAILED\n');
    failures.push(file);
    console.error((result.stdout || '').split('\n').slice(-40).join('\n'));
  }
}

if (failures.length) {
  console.error(`flaky-check: ${failures.length} spec(s) did not pass 3 times in a row.`);
  process.exit(1);
}
console.log('flaky-check: every new or changed spec passed 3 times in a row.');
