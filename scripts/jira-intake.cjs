#!/usr/bin/env node
// Jira intake for the factory (plain code, no AI).
//
//   node scripts/jira-intake.cjs poll
//     Read-only. Finds the oldest PP ticket in "Ready for testing" that is not
//     claimed, failed or done, writes requirements/<KEY>.md (ticket text is
//     untrusted: cut to summary, story and acceptance criteria, links and
//     markup stripped) and prints a JSON summary.
//   node scripts/jira-intake.cjs claim <KEY> --run-url <url>
//     Write step (write token). Adds the agent-running lock label and posts the
//     "Factory run started" comment that the 2-hour lock expiry is measured from.
//
// Env: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN_READ, JIRA_API_TOKEN_WRITE (claim only).

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const TRIGGER_STATUS = 'Ready for testing';
const LOCK_LABEL = 'agent-running';
const FAILED_LABEL = 'agent-failed';
const DONE_LABEL = 'agent-done';
const LOCK_MS = 2 * 60 * 60 * 1000; // a stuck lock expires after 2 hours
const KNOWN_ENVS = ['preview', 'int', 'uat', 'prod-sim'];

const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN_READ, JIRA_API_TOKEN_WRITE } = process.env;

function requireEnv(name, value) {
  if (!value) {
    console.error(`${name} must be set.`);
    process.exit(2);
  }
  return value;
}

async function jira(token, method, apiPath, body) {
  const base = requireEnv('JIRA_BASE_URL', JIRA_BASE_URL).replace(/\/$/, '');
  const email = requireEnv('JIRA_EMAIL', JIRA_EMAIL);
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

// Turn Jira's document format into plain text. Links and markup never survive:
// only the visible words of text nodes are kept, and URLs are cut out.
function adfToText(node, out = []) {
  if (!node) return out;
  if (Array.isArray(node)) {
    for (const child of node) adfToText(child, out);
    return out;
  }
  if (node.type === 'text' && node.text) {
    out.push(node.text.replace(/https?:\/\/\S+/g, '[link removed]'));
    return out;
  }
  const isBlock = ['paragraph', 'heading', 'listItem', 'orderedList', 'bulletList', 'blockquote', 'codeBlock', 'rule'].includes(node.type);
  if (node.type === 'listItem') out.push('\n- ');
  if (node.content) adfToText(node.content, out);
  if (isBlock && node.type !== 'listItem') out.push('\n');
  return out;
}

function descriptionToMarkdown(description) {
  return adfToText(description).join('').replace(/\n{3,}/g, '\n\n').trim();
}

function issueToRequirements(issue) {
  const key = issue.key;
  const summary = String(issue.fields.summary || '').replace(/https?:\/\/\S+/g, '[link removed]');
  const body = descriptionToMarkdown(issue.fields.description);
  return `# ${key} · ${summary}\n\n**Status:** ${TRIGGER_STATUS}\n\n${body}\n`;
}

function envFromLabels(labels) {
  for (const label of labels || []) {
    const match = /^env:(.+)$/.exec(label);
    if (match) {
      if (KNOWN_ENVS.includes(match[1])) return { env: match[1], note: `from label ${label}` };
      return { env: 'int', note: `label ${label} names an unknown environment; defaulted to int` };
    }
  }
  return { env: 'int', note: 'no env label; defaulted to int' };
}

async function findCandidate(read) {
  const jql = `project = PP AND status = "${TRIGGER_STATUS}" AND (labels IS EMPTY OR (labels NOT IN (${LOCK_LABEL}, ${FAILED_LABEL}, ${DONE_LABEL}))) ORDER BY created ASC`;
  const result = await read('GET', `/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&maxResults=1&fields=summary,description,labels,created`);
  if (result.issues && result.issues.length) return { issue: result.issues[0], reclaimed: false };

  // Nothing free: look for an expired lock (agent-running for over 2 hours).
  const locked = await read('GET', `/rest/api/3/search/jql?jql=${encodeURIComponent(`project = PP AND status = "${TRIGGER_STATUS}" AND labels = ${LOCK_LABEL}`)}&maxResults=10&fields=summary,description,labels,created,comment`);
  for (const issue of locked.issues || []) {
    const comments = (issue.fields.comment && issue.fields.comment.comments) || [];
    const starts = comments
      .map((c) => ({ created: c.created, text: adfToText(c.body).join('') }))
      .filter((c) => c.text.includes('Factory run started'))
      .sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
    const latest = starts[0];
    if (latest && Date.now() - Date.parse(latest.created) > LOCK_MS) return { issue, reclaimed: true };
  }
  return { issue: null, reclaimed: false };
}

async function poll() {
  const readToken = requireEnv('JIRA_API_TOKEN_READ', JIRA_API_TOKEN_READ);
  const read = (method, apiPath, body) => jira(readToken, method, apiPath, body);

  // Manual dispatch names one ticket directly; the schedule polls for the next one.
  const ticketIndex = process.argv.indexOf('--ticket');
  if (ticketIndex >= 0) {
    const key = process.argv[ticketIndex + 1];
    if (!/^PP-\d+$/.test(key || '')) {
      console.error('--ticket expects a key like PP-4.');
      process.exit(2);
    }
    const issue = await read('GET', `/rest/api/3/issue/${key}?fields=summary,description,labels,created`);
    return writeIntakeResult(issue, false);
  }

  const { issue, reclaimed } = await findCandidate(read);
  return writeIntakeResult(issue, reclaimed);
}

async function writeIntakeResult(issue, reclaimed) {
  if (!issue) {
    console.log(JSON.stringify({ found: false }));
    writeOutput({ found: 'false' });
    return;
  }

  const key = issue.key;
  const { env, note } = envFromLabels(issue.fields.labels);
  const requirements = issueToRequirements(issue);
  const file = path.join(root, 'requirements', `${key}.md`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, requirements);

  const summary = {
    found: true,
    ticket: key,
    env,
    envNote: note,
    reclaimed,
    summary: issue.fields.summary,
    requirementsFile: `requirements/${key}.md`,
  };
  console.log(JSON.stringify(summary));
  writeOutput({
    found: 'true',
    ticket: key,
    env,
    requirements_file: `requirements/${key}.md`,
    title: String(issue.fields.summary || '').replace(/[=\n\r]+/g, ' ').trim(),
  });
}

async function claim(key, runUrl) {
  const writeToken = requireEnv('JIRA_API_TOKEN_WRITE', JIRA_API_TOKEN_WRITE);
  const write = (method, apiPath, body) => jira(writeToken, method, apiPath, body);

  await write('PUT', `/rest/api/3/issue/${key}`, {
    update: { labels: [{ add: LOCK_LABEL }] },
  });
  await write('POST', `/rest/api/3/issue/${key}/comment`, {
    body: adfComment(`Factory run started at ${new Date().toISOString()}${runUrl ? `\nRun: ${runUrl}` : ''}`),
  });
  console.log(JSON.stringify({ claimed: key }));
}

function adfComment(text) {
  return {
    type: 'doc',
    version: 1,
    content: text.split('\n').filter(Boolean).map((line) => ({
      type: 'paragraph',
      content: [{ type: 'text', text: line }],
    })),
  };
}

function writeOutput(entries) {
  const target = process.env.GITHUB_OUTPUT;
  if (!target) return;
  fs.appendFileSync(target, Object.entries(entries).map(([k, v]) => `${k}=${v}`).join('\n') + '\n');
}

async function main() {
  const [mode, key] = process.argv.slice(2);
  const runUrlIndex = process.argv.indexOf('--run-url');
  const runUrl = runUrlIndex >= 0 ? process.argv[runUrlIndex + 1] : '';
  if (mode === 'poll') return poll();
  if (mode === 'claim' && key) return claim(key, runUrl);
  console.error('Usage: jira-intake.cjs poll [--ticket KEY] | jira-intake.cjs claim <KEY> [--run-url <url>]');
  process.exit(2);
}

main().catch((error) => {
  console.error(`Intake failed: ${error.message}`);
  process.exit(1);
});
