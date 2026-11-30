#!/usr/bin/env node
// Writes a run-identity manifest to stdout so every uploaded evidence file can
// be tied back to the exact workflow run and commit that produced it. The
// factory uploads this as the run-manifest artifact on every attempt.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const EVIDENCE_DIRS = ['reports', 'test-results', 'logs'];

function walk(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.isFile()) out.push(p);
  }
}

const files = [];
for (const d of EVIDENCE_DIRS) walk(d, files);
files.sort();

const manifest = {
  run_id: process.env.GITHUB_RUN_ID || null,
  run_attempt: process.env.GITHUB_RUN_ATTEMPT || null,
  run_url: process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : null,
  sha: process.env.GITHUB_SHA || null,
  ref: process.env.GITHUB_REF || null,
  ticket: process.env.TICKET || null,
  branch: process.env.BRANCH || null,
  generated_at: new Date().toISOString(),
  files: files.map((f) => ({
    path: f,
    bytes: fs.statSync(f).size,
    sha256: crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),
  })),
};

process.stdout.write(JSON.stringify(manifest, null, 2) + '\n');
