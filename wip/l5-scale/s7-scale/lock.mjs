const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN } = process.env;
const missing = Object.entries({ JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN })
  .filter(([, value]) => !value)
  .map(([name]) => name);

if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(", ")}`);
  process.exit(2);
}

const LOCK_MS = 2 * 60 * 60 * 1000;
const LOCK_LABEL = "agent-running";
const START_PREFIX = "Factory run started";
const baseUrl = JIRA_BASE_URL.replace(/\/+$/, "");
const credentials = Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString("base64");

async function jira(method, path, body) {
  const headers = {
    Authorization: `Basic ${credentials}`,
    Accept: "application/json",
  };
  const options = { method, headers };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${baseUrl}${path}`, options);
  if (!response.ok) {
    const raw = await response.text();
    let message = raw;
    try {
      const error = JSON.parse(raw);
      message = [
        ...(error?.errorMessages ?? []),
        ...Object.values(error?.errors ?? {}),
        error?.message,
      ].filter(Boolean).join("; ") || raw;
    } catch {
      // Jira can return a plain-text error.
    }
    throw new Error(`Jira HTTP ${response.status}: ${message || response.statusText}`);
  }
  return response.status === 204 ? null : response.json();
}

function adf(text) {
  return {
    type: "doc",
    version: 1,
    content: text.split(/\r\n|\n|\r/).filter(line => line.trim()).map(line => ({
      type: "paragraph",
      content: [{ type: "text", text: line }],
    })),
  };
}

function commentText(body) {
  if (typeof body === "string") return body;
  if (body?.type === "text") return body.text ?? "";
  if (body?.type === "hardBreak") return "\n";
  return body?.content?.map(commentText).join(body.type === "doc" ? "\n" : "") ?? "";
}

const [command, key, ...extra] = process.argv.slice(2);
if (!["lock", "unlock", "check"].includes(command) || !key || extra.length) {
  console.error("Usage: node lock.mjs <lock|unlock|check> <KEY>");
  process.exit(2);
}

const issuePath = `/rest/api/3/issue/${encodeURIComponent(key)}`;

try {
  if (command === "unlock") {
    await jira("PUT", issuePath, { update: { labels: [{ remove: LOCK_LABEL }] } });
    console.log(JSON.stringify({ unlocked: key }));
  } else {
    const fields = command === "lock" ? "labels,comment" : "labels";
    const issue = await jira("GET", `${issuePath}?fields=${fields}`);
    const locked = issue.fields.labels.includes(LOCK_LABEL);

    if (command === "check") {
      console.log(JSON.stringify({ key, locked }));
    } else {
      let newestStart = -Infinity;
      if (locked) {
        for (const comment of issue.fields.comment?.comments ?? []) {
          if (commentText(comment.body).startsWith(START_PREFIX)) {
            const created = Date.parse(comment.created);
            if (created > newestStart) newestStart = created;
          }
        }
      }

      if (Date.now() - newestStart < LOCK_MS) {
        console.log(JSON.stringify({ refused: key, reason: "locked" }));
        process.exitCode = 1;
      } else {
        await jira("PUT", issuePath, { update: { labels: [{ add: LOCK_LABEL }] } });
        await jira("POST", `${issuePath}/comment`, {
          body: adf(`${START_PREFIX} at ${new Date().toISOString()}`),
        });
        console.log(JSON.stringify({ locked: key }));
      }
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
