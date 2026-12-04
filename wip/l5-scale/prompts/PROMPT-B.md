Create .github/workflows/factory-mini.yml in this repository.

Requirements:
- Name: factory-mini. Trigger: workflow_dispatch only, with one required input
  `ticket` (the Jira ticket key).
- A concurrency group named factory-mini-${{ github.event.inputs.ticket }}
  with cancel-in-progress: false, so a second dispatch for the same ticket
  queues behind the first instead of running in parallel.
- One job named run, runs-on ubuntu-latest, timeout-minutes: 5.
- permissions: contents: read.
- Steps: actions/checkout@v4; actions/setup-node@v4 with node-version 22;
  then run: node lock.mjs lock "${{ github.event.inputs.ticket }}";
  then a step that echoes "working" and sleeps 60 seconds (so overlaps are
  visible while learning);
  finally a step with if: always() that runs
  node lock.mjs unlock "${{ github.event.inputs.ticket }}".
- The lock and unlock steps get env from repository secrets, never literal
  values: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN.
