#!/usr/bin/env node
// Factory doctor: proves the toolbox and (optionally) your configuration
// before you spend a Codex run. Prints one line per check; secrets are only
// ever reported as set/not set.
//
//   node scripts/docker/doctor.cjs            full check (toolbox + config)
//   node scripts/docker/doctor.cjs --self     toolbox only (used by docker.yml e2e)
//
// Exit code 0 when every check passes, 1 otherwise.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const selfOnly = process.argv.includes('--self');
const ROOT = process.env.QA_FACTORY_ROOT || path.join(__dirname, '..', '..');
let failures = 0;

const ok = (name, detail) => console.log(`ok    ${name}${detail ? ` - ${detail}` : ''}`);
const fail = (name, detail) => { failures += 1; console.log(`FAIL  ${name}${detail ? ` - ${detail}` : ''}`); };

const versionOf = (cmd, args, match) => {
  // Some tools (java) print their version on stderr.
  const res = spawnSync(cmd, args, { encoding: 'utf8' });
  if (res.error) return null;
  const out = `${res.stdout || ''}\n${res.stderr || ''}`.trim();
  const m = out.match(match);
  return m ? m[1] : out.split('\n')[0] || null;
};

// ffmpeg lives on PATH on the GitHub runners; the Playwright image bundles it
// inside the browser cache instead (same resolution report-gif.cjs uses).
const ffmpegPath = () => {
  if (versionOf('ffmpeg', ['-version'], /version (\S+)/)) return 'ffmpeg';
  const os = require('node:os');
  for (const root of [process.env.PLAYWRIGHT_BROWSERS_PATH || '/ms-playwright', path.join(os.homedir(), '.cache/ms-playwright')]) {
    try {
      for (const dir of fs.readdirSync(root)) {
        if (dir.startsWith('ffmpeg-')) {
          const bin = path.join(root, dir, process.platform === 'win32' ? 'ffmpeg-win.exe' : 'ffmpeg-linux');
          if (fs.existsSync(bin)) return bin;
        }
      }
    } catch { /* cache root absent */ }
  }
  return null;
};

// --- Toolbox ---------------------------------------------------------------
const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor >= 22) ok('node', process.versions.node); else fail('node', `${process.versions.node} (need >= 22)`);

const pw = versionOf('npx', ['playwright', '--version'], /([\d.]+)/);
if (pw) ok('playwright', pw); else fail('playwright', 'npx playwright --version failed');

const ffmpeg = ffmpegPath();
if (ffmpeg) ok('ffmpeg', ffmpeg === 'ffmpeg' ? 'on PATH' : `bundled at ${ffmpeg}`); else fail('ffmpeg', 'not found (dashboard GIF capture needs it)');

const java = versionOf('java', ['-version'], /"([^"]+)"/);
if (java) ok('java', java); else fail('java', 'not found (Allure generation needs a JRE >= 11)');

const codex = versionOf('codex', ['--version'], /(\S+)/);
if (codex) ok('codex', codex); else fail('codex', 'not found (npm i -g @openai/codex)');

const git = versionOf('git', ['--version'], /([\d.]+)/);
if (git) ok('git', git); else fail('git', 'not found');

const chromium = fs.existsSync(path.join(process.env.HOME || '/home/pwuser', '.cache/ms-playwright'))
  || fs.existsSync('/ms-playwright');
if (chromium) ok('browsers', 'playwright browser cache present'); else fail('browsers', 'no playwright browser cache found');

try {
  fs.accessSync(process.env.QA_FACTORY_WORK || '/work', fs.constants.W_OK);
  ok('workdir', `${process.env.QA_FACTORY_WORK || '/work'} writable`);
} catch {
  fail('workdir', `${process.env.QA_FACTORY_WORK || '/work'} not writable by ${process.env.USER || 'this user'}`);
}

if (selfOnly) {
  console.log(failures ? `\n${failures} toolbox check(s) failed.` : '\nToolbox ready.');
  process.exit(failures ? 1 : 0);
}

// --- Configuration ---------------------------------------------------------
const envFile = fs.existsSync(path.join(ROOT, '.env')) ? path.join(ROOT, '.env') : null;
if (envFile) {
  ok('.env', 'present');
  const text = fs.readFileSync(envFile, 'utf8');
  const has = (key) => new RegExp(`^${key}=\\S+`, 'm').test(text);
  for (const key of ['JIRA_BASE_URL', 'JIRA_EMAIL', 'JIRA_API_TOKEN_READ', 'JIRA_API_TOKEN_WRITE']) {
    if (has(key)) ok(key, 'set'); else fail(key, 'missing from .env');
  }
  const authJson = fs.existsSync(path.join(process.env.HOME || '', '.codex/auth.json'));
  if (has('OPENAI_API_KEY') || authJson) {
    ok('codex auth', has('OPENAI_API_KEY') ? 'API key set' : 'ChatGPT account bundle present');
  } else {
    fail('codex auth', 'neither OPENAI_API_KEY in .env nor ~/.codex/auth.json found');
  }
} else {
  fail('.env', 'not found - run node scripts/docker/init.cjs first');
}

for (const name of ['int', 'uat', 'prod-sim']) {
  const file = path.join(ROOT, 'environments', `${name}.env`);
  if (fs.existsSync(file)) ok(`environments/${name}.env`, 'present');
  else fail(`environments/${name}.env`, 'missing');
}

console.log(failures ? `\n${failures} check(s) failed. Fix them and re-run the doctor.` : '\nFactory ready. Dispatch a ticket and watch it work.');
process.exit(failures ? 1 : 0);
