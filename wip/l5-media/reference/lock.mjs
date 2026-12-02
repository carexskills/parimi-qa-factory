// lock.mjs - take, refuse and release a lock label on a Jira ticket.
// Usage:
//   node lock.mjs lock <KEY>
//   node lock.mjs unlock <KEY>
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

const [mode, key] = process.argv.slice(2);
if (mode === 'lock') {
  if (!key) throw new Error('lock needs <KEY>');
  await lockTicket(key);
} else if (mode === 'unlock') {
  if (!key) throw new Error('unlock needs <KEY>');
  await unlockTicket(key);
} else {
  throw new Error('usage: lock.mjs {lock|unlock} <KEY>');
}
