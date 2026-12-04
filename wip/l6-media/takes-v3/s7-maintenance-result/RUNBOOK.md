# Runbook
Every repair gets its row the day it happens.

| Symptom | Cause | Fix |
| --- | --- | --- |
| Jira answers 404 "Issue does not exist" for every ticket | Scoped API token used on the site URL | Call the gateway at `https://api.atlassian.com/ex/jira/<cloudId>/rest/api/3/...`. Run `bash preflight.sh` to confirm. |
| Agent step fails with a model not found error | The pinned model left this key's list | Run `bash preflight.sh`, pick a listed model, and update the `CODEX_MODEL` repo variable. |
| Jira calls start answering 401 | The API token expired (this one expires Nov 29, 2027) | Create a new scoped token, run `gh secret set JIRA_API_TOKEN`, delete the old token, then run `bash preflight.sh`. |
