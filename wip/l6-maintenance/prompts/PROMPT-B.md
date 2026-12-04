Create RUNBOOK.md in this folder: a symptom-to-fix table with a header row and
exactly three rows, plus a one-line title and a one-line rule under it.

Rows (symptom | cause | fix):
1. Jira answers 404 "Issue does not exist" for every ticket | scoped API token
   used on the site URL | call the gateway
   https://api.atlassian.com/ex/jira/<cloudId>/rest/api/3/... ; run
   bash preflight.sh to confirm.
2. Agent step fails with a model not found error | the pinned model left this
   key's list | run bash preflight.sh, pick a listed model, update the
   CODEX_MODEL repo variable.
3. Jira calls start answering 401 | the API token expired (this one: Nov 29,
   2027) | create a new scoped token, gh secret set JIRA_API_TOKEN, delete
   the old token, then run bash preflight.sh.

Rule line: "Every repair gets its row the day it happens."
