#!/usr/bin/env node
// Jira write-back for the factory (plain code, no AI; write token only).
//
//   node scripts/jira-writeback.cjs comment <KEY> --body-file <path>
//   node scripts/jira-writeback.cjs label <KEY> --add a,b --remove c
//   node scripts/jira-writeback.cjs transition <KEY> --to "INT"
//   node scripts/jira-writeback.cjs defect <KEY> --title "..." --body-file <path>
//
// Env: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN_WRITE.

const fs = require('node:fs');

const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN_WRITE } = process.env;

function requireEnv(name, value) {
  if (!value) {
    console.error(`${name} must be set.`);
    process.exit(2);
  }
  return value;
}

async function jira(method, apiPath, body) {
  const base = requireEnv('JIRA_BASE_URL', JIRA_BASE_URL).replace(/\/$/, '');
  const email = requireEnv('JIRA_EMAIL', JIRA_EMAIL);
  const token = requireEnv('JIRA_API_TOKEN_WRITE', JIRA_API_TOKEN_WRITE);
  const response = await fetch(`${base}${apiPath}`, {
    method,
    headers: {
      authorization: `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`,
      accept: 'application/json',
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Jira ${method} ${apiPath} failed (${response.status}): ${text.slice(0, 300)}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

function adfDoc(text) {
  return {
    type: 'doc',
    version: 1,
    content: text.split('\n').filter(Boolean).map((line) => {
      const heading = /^(#{1,3})\s+(.*)$/.exec(line);
      if (heading) {
        return { type: 'heading', attrs: { level: heading[1].length }, content: [{ type: 'text', text: heading[2] }] };
      }
      return { type: 'paragraph', content: [{ type: 'text', text: line }] };
    }),
  };
}

function arg(flag) {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function comment(key) {
  const bodyFile = arg('--body-file');
  if (!bodyFile) throw new Error('comment needs --body-file');
  const body = fs.readFileSync(bodyFile, 'utf8');
  const result = await jira('POST', `/rest/api/3/issue/${key}/comment`, { body: adfDoc(body) });
  console.log(JSON.stringify({ commented: key, id: result.id }));
}

async function label(key) {
  const add = (arg('--add') || '').split(',').filter(Boolean);
  const remove = (arg('--remove') || '').split(',').filter(Boolean);
  const update = { labels: [...add.map((l) => ({ add: l })), ...remove.map((l) => ({ remove: l }))] };
  if (!update.labels.length) throw new Error('label needs --add and/or --remove');
  await jira('PUT', `/rest/api/3/issue/${key}`, { update });
  console.log(JSON.stringify({ labelled: key, add, remove }));
}

async function transition(key) {
  const target = arg('--to');
  if (!target) throw new Error('transition needs --to <status name>');
  const { transitions } = await jira('GET', `/rest/api/3/issue/${key}/transitions`);
  const match = transitions.find((t) =>
    (t.to && t.to.name && t.to.name.toLowerCase() === target.toLowerCase()) ||
    t.name.toLowerCase() === target.toLowerCase());
  if (!match) {
    throw new Error(`No transition from ${key} to "${target}". Available: ${transitions.map((t) => (t.to && t.to.name) || t.name).join(', ')}`);
  }
  await jira('POST', `/rest/api/3/issue/${key}/transitions`, { transition: { id: match.id } });
  console.log(JSON.stringify({ transitioned: key, to: (match.to && match.to.name) || target }));
}

async function defect(key) {
  const title = arg('--title');
  const bodyFile = arg('--body-file');
  if (!title || !bodyFile) throw new Error('defect needs --title and --body-file');
  const body = fs.readFileSync(bodyFile, 'utf8');
  const issue = await jira('POST', '/rest/api/3/issue', {
    fields: {
      project: { key: 'PP' },
      issuetype: { name: 'Bug' },
      summary: title,
      labels: ['agent-found', 'parimipractice'],
      description: adfDoc(body),
    },
  });
  await jira('POST', `/rest/api/3/issue/${key}/comment`, {
    body: adfDoc(`Suspected app defect found by the factory: filed as ${issue.key}.\n${body.split('\n')[0]}`),
  });
  console.log(JSON.stringify({ defect: issue.key, source: key }));
}

async function main() {
  const [mode, key] = process.argv.slice(2);
  if (!mode || !key) {
    console.error('Usage: jira-writeback.cjs {comment|label|transition|defect} <KEY> [flags]');
    process.exit(2);
  }
  if (mode === 'comment') return comment(key);
  if (mode === 'label') return label(key);
  if (mode === 'transition') return transition(key);
  if (mode === 'defect') return defect(key);
  console.error(`Unknown mode: ${mode}`);
  process.exit(2);
}

main().catch((error) => {
  console.error(`Write-back failed: ${error.message}`);
  process.exit(1);
});
