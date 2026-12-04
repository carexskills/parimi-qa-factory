Create the file writeback.mjs in this folder. Plain Node, no packages.

Requirements:
- Read three environment variables: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN.
  Fail loudly with process.exit(2) if any is missing.
- One helper `jira(method, path, body)`: Basic auth header from email:token
  base64-encoded, one fetch, JSON body when given. Throw an Error with the
  status and Jira's message when the response is not OK. Return null on 204,
  otherwise the parsed JSON.
- Jira comments need an Atlassian Document Format body: write adf(text) that
  turns plain text into one paragraph per non-empty line.
- Command `comment <KEY> --body-file <path>`: POST to
  /rest/api/3/issue/<KEY>/comment with the ADF body, then print one JSON
  receipt line: {"commented": "<KEY>", "id": "<new comment id>"}.
- Command `label <KEY> --add <label>`: PUT to /rest/api/3/issue/<KEY> with
  update labels add, then print: {"labelled": "<KEY>", "add": "<label>"}.
- Usage error for anything else. Also create comment.txt with two short
  lines: a report check note saying this comment was written by writeback.mjs,
  the script built in this lesson.
