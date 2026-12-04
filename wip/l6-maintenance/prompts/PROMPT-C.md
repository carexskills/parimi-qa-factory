Create .github/workflows/drift.yml.

Requirements:
- name: drift
- Triggers: schedule with a nightly cron at 02:17 UTC, and workflow_dispatch.
  Add a one-line comment above the schedule: the schedule is best-effort and
  can skip, so the manual trigger is the backup.
- permissions: contents read only.
- One job, check, on ubuntu-latest, timeout-minutes: 5.
- Steps: actions/checkout@v4; then a step named "Preflight" that runs
  bash preflight.sh with env JIRA_BASE_URL and JIRA_CLOUD_ID from repo
  variables and JIRA_EMAIL and JIRA_API_TOKEN from repo secrets.
- A failing preflight must fail the job. No continue-on-error anywhere.
