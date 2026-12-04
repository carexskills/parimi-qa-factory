import { readFile } from 'node:fs/promises';

const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN } = process.env;
const missing = Object.entries({ JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN })
  .filter(([, value]) => !value)
  .map(([name]) => name);

if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(2);
}

async function jira(method, path, body) {
  const credentials = Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');
  const headers = { Authorization: `Basic ${credentials}`, Accept: 'application/json' };
  const options = { method, headers };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${JIRA_BASE_URL.replace(/\/+$/, '')}${path}`, options);
  if (!response.ok) {
    const raw = await response.text();
    let message = raw.trim() || response.statusText;
    try {
      const error = JSON.parse(raw);
      const details = [
        error?.message,
        ...(error?.errorMessages ?? []),
        ...Object.values(error?.errors ?? {}),
      ].filter(Boolean);
      if (details.length) message = details.join('; ');
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    throw new Error(`Jira request failed (${response.status}): ${message}`);
  }
  return response.status === 204 ? null : response.json();
}

function adf(text) {
  return {
    type: 'doc',
    version: 1,
    content: text.split(/\r\n|\n|\r/).filter(line => line.trim()).map(line => ({
      type: 'paragraph',
      content: [{ type: 'text', text: line }],
    })),
  };
}

const args = process.argv.slice(2);
const [command, key, flag, value] = args;
const isComment = command === 'comment' && flag === '--body-file';
const isLabel = command === 'label' && flag === '--add';

if (args.length !== 4 || !key || key.startsWith('-') || !value || (!isComment && !isLabel)) {
  console.error('Usage: node writeback.mjs comment <KEY> --body-file <path>');
  console.error('       node writeback.mjs label <KEY> --add <label>');
  process.exit(2);
}

const issuePath = `/rest/api/3/issue/${encodeURIComponent(key)}`;
try {
  if (isComment) {
    const text = await readFile(value, 'utf8');
    const comment = await jira('POST', `${issuePath}/comment`, { body: adf(text) });
    console.log(JSON.stringify({ commented: key, id: String(comment.id) }));
  } else {
    await jira('PUT', issuePath, { update: { labels: [{ add: value }] } });
    console.log(JSON.stringify({ labelled: key, add: value }));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
