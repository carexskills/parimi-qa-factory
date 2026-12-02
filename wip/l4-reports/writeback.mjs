// writeback.mjs - post a comment or a label to a Jira ticket.
// Usage:
//   node writeback.mjs comment <KEY> --body-file <path>
//   node writeback.mjs label <KEY> --add <label>
import fs from 'node:fs/promises';

const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN } = process.env;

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
} else {
  throw new Error('usage: writeback.mjs {comment|label} <KEY> [--body-file p|--add l]');
}
