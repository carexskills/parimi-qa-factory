Create the file lock.mjs in this folder. Plain Node, no packages.

Requirements:
- Read three environment variables: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN.
  Fail loudly with process.exit(2) if any is missing.
- One helper `jira(method, path, body)`: Basic auth header from email:token
  base64-encoded, one fetch, JSON body when given. Throw an Error with the
  status and Jira's message when the response is not OK. Return null on 204,
  otherwise the parsed JSON.
- Jira comments need an Atlassian Document Format body: write adf(text) that
  turns plain text into one paragraph per non-empty line.
- Constant LOCK_MS = 2 * 60 * 60 * 1000 (two hours).
- Command `lock <KEY>`: GET /rest/api/3/issue/<KEY>?fields=labels,comment.
  If the labels include agent-running, find the newest comment whose body
  starts with "Factory run started" and read its created time. If that age is
  under LOCK_MS, print one JSON line {"refused":"<KEY>","reason":"locked"} and
  exit 1. Otherwise (no label, or stale lock) PUT /rest/api/3/issue/<KEY> with
  update labels add agent-running, POST a comment "Factory run started at
  <ISO timestamp>", then print {"locked":"<KEY>"}.
- Command `unlock <KEY>`: PUT with update labels remove agent-running, then
  print {"unlocked":"<KEY>"}.
- Command `check <KEY>`: print {"key":"<KEY>","locked":true|false} from the
  labels only, no writes.
- Usage error for anything else.
