#!/usr/bin/env node
// Onboarding wizard: turn a fresh checkout (or container) into a configured
// factory in one pass. Writes .env (mode 0600) and environments/<env>.env,
// never echoes a secret back, and finishes by running the doctor.
//
//   node scripts/docker/init.cjs
//
// Non-interactive shells (CI) should write .env themselves; the wizard
// refuses to run without a TTY.
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const ROOT = process.env.QA_FACTORY_ROOT || path.join(__dirname, '..', '..');

if (!process.stdin.isTTY) {
  console.error('The wizard needs an interactive terminal. In CI, write .env from your secrets store instead.');
  process.exit(2);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (question, { secret = false, fallback = '' } = {}) => new Promise((resolve) => {
  if (secret && process.stdout.isTTY) {
    // Mute the echo while a secret is typed.
    const onData = (char) => {
      const s = char.toString();
      if (s === '\n' || s === '\r' || s === '') process.stdout.write('\n');
      else process.stdout.write('*');
    };
    process.stdin.on('data', onData);
    rl.question(`${question}: `, (answer) => {
      process.stdin.removeListener('data', onData);
      resolve(answer.trim() || fallback);
    });
  } else {
    rl.question(fallback ? `${question} [${fallback}]: ` : `${question}: `, (answer) => resolve(answer.trim() || fallback));
  }
});

(async () => {
  console.log('Parimi QA Factory - onboarding\n');
  console.log('This writes .env (0600, gitignored) and environments/int.env.');
  console.log('Values are stored locally and never printed back.\n');

  const jiraBase = await ask('Jira base URL (e.g. https://yoursite.atlassian.net)');
  const jiraEmail = await ask('Jira account email');
  const jiraRead = await ask('Jira read API token', { secret: true });
  const jiraWrite = await ask('Jira write API token', { secret: true });

  console.log('\nCodex sign-in:');
  console.log('  A - ChatGPT account (recommended if you already have ChatGPT Plus)');
  console.log('  B - prepaid OpenAI API key');
  const choice = (await ask('Choose A or B', { fallback: 'A' })).toUpperCase();
  let openaiKey = '';
  let authPath = '';
  if (choice === 'B') {
    openaiKey = await ask('OpenAI API key', { secret: true });
  } else {
    authPath = await ask('Path to your codex auth.json (run `codex login` on your machine first)', { fallback: path.join(process.env.HOME || '', '.codex/auth.json') });
  }

  const appUrl = await ask('Your sample app base URL for the int environment', { fallback: 'http://host.docker.internal:8096' });

  const lines = [
    `JIRA_BASE_URL=${jiraBase}`,
    `JIRA_EMAIL=${jiraEmail}`,
    `JIRA_API_TOKEN_READ=${jiraRead}`,
    `JIRA_API_TOKEN_WRITE=${jiraWrite}`,
  ];
  if (openaiKey) lines.push(`OPENAI_API_KEY=${openaiKey}`);
  const envFile = path.join(ROOT, '.env');
  fs.writeFileSync(envFile, lines.join('\n') + '\n', { mode: 0o600 });

  if (authPath) {
    const target = path.join(process.env.HOME || '', '.codex', 'auth.json');
    try {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(authPath, target);
      fs.chmodSync(target, 0o600);
    } catch (err) {
      console.log(`\nCould not copy ${authPath}: ${err.message}. Run codex login inside the container instead.`);
    }
  }

  const intEnv = path.join(ROOT, 'environments', 'int.env');
  if (!fs.existsSync(intEnv) || !fs.readFileSync(intEnv, 'utf8').includes('BASE_URL=')) {
    fs.writeFileSync(intEnv, `# int environment (onboarding wizard)\nBASE_URL=${appUrl}\n`);
  }

  console.log('\nConfiguration written. Running the doctor...\n');
  rl.close();
  const { spawnSync } = require('node:child_process');
  const res = spawnSync(process.execPath, [path.join(__dirname, 'doctor.cjs')], { stdio: 'inherit' });
  process.exit(res.status ?? 1);
})();
