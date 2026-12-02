// lock.mjs - comment, label, lock and unlock a Jira ticket.
// Usage:
//   node lock.mjs comment <KEY> --body-file <path>
//   node lock.mjs label <KEY> --add <label>
//   node lock.mjs lock <KEY>
//   node lock.mjs unlock <KEY>

import fs from 'node:fs/promises';

const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN } = process.env;
const LOCK_LABEL = 'agent-running';

async function jira(method, path, body) {
  const auth = Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');
  const res = await fetch(`${JIRA_BASE_URL}${path}`, {
    method,
    headers: { authorization: `Basic ${auth}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Jira answered ${res.status}: ${await res.text()}`);
  return res.status === 204 ? {} : res.json();
}

async function lockTicket(key) {
  const issue = await jira('GET', `/rest/api/3/issue/${key}?fields=labels`);
  const labels = issue.fields.labels;
  if (labels.includes(LOCK_LABEL)) {
    console.log(JSON.stringify({ refused: 'locked already' }));
    process.exit(1);
  }
  await jira('PUT', `/rest/api/3/issue/${key}`, { update: { labels: [{ add: LOCK_LABEL }] } });
  console.log(JSON.stringify({ locked: key }));
}

async function unlockTicket(key) {
  await jira('PUT', `/rest/api/3/issue/${key}`, { update: { labels: [{ remove: LOCK_LABEL }] } });
  console.log(JSON.stringify({ unlocked: key }));
}


function adf(text) {
  return {
    type: 'doc',
    version: 1,
    content: text.split('\n').filter((line) => line.length > 0).map((line) => ({
      type: 'paragraph',
      content: [{ type: 'text', text: line }],
    })),
  };
}

async function comment(key, bodyFile) {
  const body = (await fs.readFile(bodyFile, 'utf8')).trim();
  const result = await jira('POST', `/rest/api/3/issue/${key}/comment`, { body: adf(body) });
  console.log(JSON.stringify({ commented: key, id: result.id }));
}

async function label(key, add) {
  await jira('PUT', `/rest/api/3/issue/${key}`, { update: { labels: [{ add }] } });
  console.log(JSON.stringify({ labelled: key, add }));
}

const [mode, key, ...rest] = process.argv.slice(2);
if (mode === 'comment') {
  const bodyFile = rest[rest.indexOf('--body-file') + 1];
  if (!key || !bodyFile) throw new Error('comment needs <KEY> and --body-file <path>');
  await comment(key, bodyFile);
} else if (mode === 'label') {
  const add = rest[rest.indexOf('--add') + 1];
  if (!key || !add) throw new Error('label needs <KEY> and --add <label>');
  await label(key, add);
} else if (mode === 'lock') {
  if (!key) throw new Error('lock needs <KEY>');
  await lockTicket(key);
} else if (mode === 'unlock') {
  if (!key) throw new Error('unlock needs <KEY>');
  await unlockTicket(key);
} else {
  throw new Error('usage: lock.mjs {comment|label|lock|unlock} <KEY> [--body-file p|--add l]');
}
