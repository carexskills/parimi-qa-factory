# Factory runbook

How the unattended QA factory runs, and what to do when it doesn't.

## What runs when

| Workflow | Trigger | What it does |
|---|---|---|
| `factory.yml` | every 30 min (schedule) + manual dispatch | Picks one Jira ticket in "Ready for testing", runs the agent loop, walks the environment ladder, reports to Jira and opens a PR |
| `env-check.yml` | manual dispatch | Starts one environment and runs its smoke seed test |
| `nightly-drift.yml` | nightly + manual dispatch | Compares uat vs prod-sim runtimes (`scripts/drift-check.cjs`) |
| `keepalive.yml` | weekly | Re-enables `factory.yml` (GitHub disables schedules in public repos after 60 days idle) |
| `release.yml` | every 15 min (schedule) + manual dispatch | Polls the app source repo; on a new commit builds (or pins) ONE image tagged `sha-<commit>`, pushes to GHCR, triggers `promote.yml`. See `docs/promotion.md` |
| `promote.yml` | dispatch from `release.yml` + manual dispatch | Deploys one immutable digest preview -> int -> uat -> prod-sim with tests per stage; halts on failure. See `docs/promotion.md` |

## One factory run, stage by stage

1. **intake** - plain code, no AI. `scripts/jira-intake.cjs poll` finds the oldest
   unclaimed ticket (labels `agent-running`, `agent-failed`, `agent-done` are
   skipped; a lock older than 2 hours is reclaimed). The ticket text is
   untrusted: it is cut to summary, story and acceptance criteria, links and
   markup stripped, and written to `requirements/<KEY>.md`. `claim` adds the
   `agent-running` label and posts the "Factory run started" comment the lock
   expiry is measured from. Target environment comes from an `env:<name>` label,
   default `int`.
2. **preview** - smoke tests (`@smoke`) on the preview environment. The cheap
   gate: if the image or the base suite is broken, no AI token is spent.
3. **agent** (default `int`) - the agent loop. Codex runs three roles from
   `.codex/agents/`, bound by the prompts in `.codex/prompts/`:
   planner (read-only) writes `specs/plans/<ticket>-plan.md`,
   generator (workspace-write) implements it, then static gates
   (`npm run verify`, `npm run phi:scan`, `npm run trace`),
   the flaky check (new tests pass 3 times in a row), and the full suite.
   Failures go to the healer, at most **3 rounds**; after every round
   `npm run verify:agents` rejects edits outside `tests/` or to expected
   values. A failing assertion that names a `BR-...` id is an **app defect**:
   healing stops and the run reports it instead. Work lands on branch
   `factory/<ticket>`, never on main.
4. **uat** - full suite, runs automatically. Real teams add a human approval
   gate here: set a required reviewer on the uat GitHub Environment and this
   job waits for their approval (optional, documented in the lesson; the
   factory itself is fully unattended). Dispatch with `reset=true` is the only
   way the UAT data is wiped.
5. **prod-sim** - read-only tests (`@readonly`) only; tests never write here.
6. **report** - opens the PR (with the healed-tests list for human review),
   posts the Jira comment, swaps `agent-running` for `agent-done` or
   `agent-failed`, and files a Bug ticket for app defects.

Any red stage stops the ladder. "Rollback" is: close the PR, remove the label,
comment on Jira. Nothing is deployed anywhere.

## Secrets and where they live

| Secret | Scope | Used by |
|---|---|---|
| `OPENAI_API_KEY` | repo secret | codex steps of the agent job only. Note: codex 0.172 does NOT attach this env var by itself (requests fail 401 "Missing bearer"); the agent job runs `printenv OPENAI_API_KEY \| codex login --with-api-key` first. The model comes from the `CODEX_MODEL` repo variable |
| `JIRA_BASE_URL`, `JIRA_EMAIL` | repo secrets | intake and report jobs only |
| `JIRA_API_TOKEN_READ` | repo secret | intake poll/pick |
| `JIRA_API_TOKEN_WRITE` | repo secret | intake claim, report write-back, drift comment |
| `JWT_SECRET`, `PARIMIPRACTICE_TOTP_SECRET` | GitHub Environment secrets (preview, int, uat, prod-sim; different per env) | written to `environments/<env>.secrets.env` at run time, which `scripts/env.sh` reads |

The API tokens are scoped Atlassian tokens (created at
id.atlassian.com/manage-profile -> Security -> API tokens -> "Create API token
with scopes") with `read:jira-work` and `read:jira-work` + `write:jira-work`.
Scoped tokens only work through the Atlassian gateway, so `JIRA_BASE_URL` must
be `https://api.atlassian.com/ex/jira/<cloudId>` (find the cloud id at
`https://<site>.atlassian.net/_edge/tenant_info`). Calling the site URL
(`https://<site>.atlassian.net/rest/api/3/...`) with a scoped token fails with
404 "issue does not exist". The course tokens expire on Nov 29, 2027; rotate by
creating a new token and updating the repo secret.

In this course the tokens belong to the site admin account for simplicity. In
production, use a dedicated automation user limited to the one Jira project
(no site admin), so the tokens can never touch another space.

The nightly drift check uses ephemeral random secrets; both volumes are
disposable.

## Budgets

- One ticket per run, one run per ticket at a time (concurrency group + lock label).
- Codex: small model with low reasoning effort (repo variable `CODEX_MODEL`,
  default `gpt-5.1-codex-mini`), per-step `timeout-minutes`, max 3 healer rounds.
- Set a monthly spend limit on the OpenAI project that owns the key.
- Codex or API outage: the run errors, the lock expires after 2 hours, the next
  schedule tick retries. Nothing loops forever.

## Failure playbook

- **Ticket stays `agent-running` with no activity**: the run died before the
  report stage. The lock expires 2 hours after the "Factory run started"
  comment; the next tick reclaims it. To retry now, remove the label by hand.
- **`agent-failed`**: read the Jira comment, then the run's `agent-evidence`
  artifact (Playwright report, traces). Test defects the healer fixed are listed
  in the PR body for human review.
- **A Bug labelled `agent-found` appears**: a BR-ID assertion failed. That is an
  app defect by definition; the factory never edits those assertions. Treat the
  Bug as the source of truth.
- **Nightly drift fails**: compare the runtimes with `npm run drift` locally.
  When repo variable `DRIFT_COMMENT_TICKET` is set, the workflow also comments
  on that Jira ticket.
- **Schedule stopped firing**: check the workflow is enabled (keepalive does
  this weekly) and that the repo had activity in the last 60 days.
- **Scheduled runs silently skipped**: GitHub's scheduler is best-effort and
  drops fires under load - observed overnight 2026-11-29/30, when the
  30-minute factory poll fired once in ten hours and nightly-drift missed
  its slot entirely. Every poll is idempotent, so nothing breaks; the next
  fire catches up. If a real clock ever matters (an SLA on ticket pickup),
  trigger `workflow_dispatch` from an external scheduler instead of relying
  on `cron`.
