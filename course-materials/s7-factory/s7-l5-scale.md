# s7-l5 — Scale: budgets, concurrency and locks

## Slides

**Slide 1 — Title.** "Scale: budgets, concurrency and locks." Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** An unattended factory is a
machine that can spend money and hold state while nobody watches. So every
run is bounded: one ticket per run, a concurrency group that cancels
duplicates, a 2-hour stale lock, a model budget per run, and a nightly
sweeper that expires abandoned locks. [Diagram: ticket -> lock -> bounded
run -> release/sweep.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Opening: the nightly-drift sweep log expiring a stale lock (finished
  product).
- Short; no long waits. Optional pause while keepalive runs (~10s).

## Script

[SCREEN: nightly sweep log line clearing a lock older than 2h.]
"Last night, while nobody worked, this job found a lock an abandoned run
left behind and cleared it. [HIGHLIGHT: the log line with the ticket ID.]
Unattended does not mean unbounded. Today: every bound in this factory and
the failure each one prevents."

[SCREEN: factory.yml concurrency block.]
"First bound: one run per branch. [ZOOM: group + cancel-in-progress.] Two
dispatches for the same ticket never run side by side; the newer one wins
and the half-finished one dies."

[SCREEN: intake job, the agent-running label write.]
"Second bound: the Jira label IS the lock. [HIGHLIGHT: agent-running.] The
CLI skips any ticket already carrying it. Predict the failure without it."
[PAUSE 5s.] "Two factory runs test the same ticket, both open PRs, both
comment - and nobody can tell which result is real."

[SCREEN: the stale-sweep step in nightly-drift.yml.]
"Third bound: locks expire. A crashed run never holds a ticket past two
hours. The sweeper re-queues the ticket for the next poll. [HIGHLIGHT: the
2-hour comparison.] Crash recovery is a schedule, not an incident."

[SCREEN: docs/codex-in-ci.md, the budget section.]
"Fourth bound: money. The CLI carries a model whitelist and a budget per
run - [ZOOM: CODEX_MODEL and the per-agent timeouts in factory.yml] - and
the healer cap you met in lesson 2 is also a budget: three paid repairs,
then escalation. When the provider said no - [SCREEN: the quota failure run]
- the run failed LOUD at the first agent, with the reason in the log. That
is the correct shape of a money failure: immediate, visible, ticket intact."

[SCREEN: keepalive.yml.]
"And the quiet job that keeps the floor from freezing: GitHub disables
scheduled workflows after sixty days without activity, so once a week
keepalive re-enables them through the API. [ZOOM: the cron line - weekly,
not hourly.] And a production truth you only learn by watching: GitHub's
scheduler is best-effort. Overnight, most of our thirty-minute polls were
simply skipped - the run list shows it. The factory still works because
every poll is idempotent, but if your SLA needs a real clock, an external
scheduler pings the dispatch endpoint. That is a runbook symptom, not a
bug."

**Learner task.** Find the four bounds in the workflows and write one
sentence each naming the failure it prevents. Deliverable:
`bounds-<yourname>.md`.

[Outro.]

## Resources

- .github/workflows/factory.yml (concurrency, timeouts)
- .github/workflows/nightly-drift.yml (stale sweep, drift PR)
- .github/workflows/keepalive.yml
- docs/codex-in-ci.md (model whitelist, budgets, quota failure run
  46315373074)
