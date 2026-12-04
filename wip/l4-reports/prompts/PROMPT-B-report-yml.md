Create .github/workflows/report.yml in this repository.

Requirements:
- Name: report. Trigger: workflow_dispatch only.
- One job named report, runs-on ubuntu-latest.
- permissions: contents: read.
- Steps: actions/checkout@v4; actions/setup-node@v4 with node-version 22;
  then run: node writeback.mjs comment <TICKET> --body-file comment.txt   # <TICKET> = the fresh lesson ticket created at filming time
- The run step gets env from repository secrets, never literal values:
  JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN.
