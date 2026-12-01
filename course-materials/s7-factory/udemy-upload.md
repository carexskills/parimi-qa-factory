# Section 7 — Udemy upload sheet

Everything the instructor pastes into the Udemy curriculum builder for the
new section. Voice and format match the live course ("Playwright + Codex +
Git+JIRA: E2E Agentic Test Automation", 6 sections, 62 lectures): short
lectures, two-paragraph descriptions, and a "Your turn, solution / Common
mistake" line per lecture. Videos record from the scripts in
s7-l1..s7-l6 in this folder; every resource named below is a real file in
this repo.

**Section title:** The Unattended Factory: CI/CD, Defects and Scale

**Section description (learning outcome):** Take the factory from your
machine into CI. One image digest travels preview, int, uat and prod-sim
with tests at every gate; the planner, generator and healer run unattended
on Jira tickets inside hard limits; and every run ends in evidence a
reviewer can check. You finish by keeping the machine healthy: rotation,
drift and a runbook repair.

---

## 7.1 The Stage Ladder: Build Once, Promote by Digest (est. 6-7 min)

One image, four environments, and the same immutable digest at every stop.
You watch a finished promotion run green end to end, then walk the workflow
that did it: resolve the tag to a digest, deploy that digest to preview,
int, uat and prod-sim, and test at each stage.

A failed stage stops the line, and you see that too: a real run where
preview could not pull the image and int, uat and prod-sim never started.
You finish by dispatching a promotion yourself and reading its summary.

Your turn, solution: the all-green summary of your own promote run, saved
as a screenshot. Common mistake: promoting a tag instead of a digest - a
tag can be moved to different bytes later, a digest cannot.

**Resources:** docs/promotion.md; .github/workflows/promote.yml;
environments/compose.yml. **Script/slides:** s7-l1-cicd-stage-ladder.md.
**Checkpoint tag:** s7-l1.

## 7.2 The Defect Loop: Planner, Generator and Healer in CI (est. 6-7 min)

A Jira ticket goes in, and a reviewed test suite comes out - no human in
the loop. The planner drafts the test plan read-only, the generator writes
tests with workspace-write, and the healer repairs only broken tests, at
most three times.

The most important rule in this lecture is when the machine stops. After
three heals the factory writes a Bug ticket, links the failing rule, labels
the ticket and escalates to a human, because a fourth heal would be hiding
a defect, not fixing a test.

Your turn, solution: your one-paragraph answer naming the three change
types the healer may never make, and why each protects defect detection.
Common mistake: raising the healer cap instead of asking why the suite is
red.

**Resources:** .codex/prompts/planner.md, generator.md, healer.md;
scripts/jira-writeback.cjs; docs/codex-in-ci.md. **Script/slides:**
s7-l2-defect-loop.md. **Checkpoint tag:** s7-l2.

## 7.3 Git Review for Agent Code: Branches, PRs and Gates (est. 5-6 min)

Agent-written code gets more review discipline, not less. The factory works
on its own branch per ticket, opens a pull request that lists every test it
added or healed, and waits for green checks and a human merge.

You see why the healed-tests list is the heart of the PR: a healed test is
a claim that a failure was the test's fault, and checking that claim is the
reviewer's whole job. Every push also passes a secrets scan before any PR
exists.

Your turn, solution: your one-line review comment naming the single most
important thing to verify before merging an agent PR. Common mistake:
reviewing only the new tests and skipping the healed ones.

**Resources:** .github/workflows/factory.yml; scripts/phi-scan.cjs. **Script/
slides:** s7-l3-git-review.md. **Checkpoint tag:** s7-l3.

## 7.4 Reports People Can Trust: Jira Write-Back and Evidence (est. 5-6 min)

Every run ends with four pieces of evidence: a comment on the Jira ticket,
labels that show the state, the Actions artifacts, and a one-page run
summary. You follow the chain from ticket to comment to run to artifacts
and check that it holds.

The write-back itself is three plain REST calls, each echoing a one-line
receipt into the log, and a nightly job regenerates the trace matrix and
badges so yesterday's report cannot quietly rot.

Your turn, solution: your evidence file for one run - comment link, label
state, artifact list and summary screenshot. Common mistake: reporting a
result with no link back to the run that produced it.

**Resources:** scripts/jira-writeback.cjs; scripts/drift-check.cjs;
docs/jira-api-tokens.md. **Script/slides:** s7-l4-reports.md.
**Checkpoint tag:** s7-l4.

## 7.5 Scaling Safely: Budgets, Concurrency and Locks (est. 5-6 min)

An unattended factory can spend money and hold state while nobody watches,
so every run is bounded. One ticket per run, a concurrency group that
queues duplicates, a Jira label as the lock, a two-hour lock expiry,
and a model budget per run.

You also see the correct shape of a money failure: when the provider
account ran out of credits during this course's own build, the run failed
loud at the first agent with the reason in the log and the ticket intact.

Your turn, solution: your four-sentence file naming each bound and the
failure it prevents. Common mistake: treating a crashed run's lock as an
incident instead of letting the two-hour expiry release it.

**Resources:** .github/workflows/factory.yml, nightly-drift.yml,
keepalive.yml; docs/codex-in-ci.md. **Script/slides:** s7-l5-scale.md.
**Checkpoint tag:** s7-l5.

## 7.6 Maintaining the Factory: Runbook, Rotation and Drift (est. 6-7 min)

A factory only its builder can repair is not production. You use the
runbook live: match a symptom - Jira answering "issue does not exist" for a
ticket that exists - to its fix, and learn why scoped tokens must call the
API gateway URL, not the site URL.

Then the dated chores: rotating the Jira tokens before their expiry,
probing which models the API key may actually use instead of guessing, and
resetting every environment in about a minute so test data never needs
debugging.

Your turn, solution: your repair note for one runbook symptom, with the
before and after evidence. Common mistake: guessing model names when codex
404s instead of asking the key what it can use.

**Resources:** docs/runbook.md; docs/jira-api-tokens.md;
docs/codex-in-ci.md; scripts/env.sh. **Script/slides:**
s7-l6-maintenance.md. **Checkpoint tag:** s7-l6.

## 7.7 Mini Project 7: Run the Factory End to End (est. 8-10 min)

The capstone. You take one practice ticket through the whole machine
yourself: dispatch the factory workflow, watch intake claim the ticket,
let the agents plan and generate, review the pull request the factory
opens, and read the evidence it writes back to Jira.

The brief and acceptance bar are in the resources. You pass when your
ticket carries the comment, the labels and the run link, and your review
comment on the PR names what you verified before merging.

Your turn, solution: your completed evidence file and PR review comment.
Common mistake: merging the PR because the checks are green without
reading the healed-tests list.

**Resources:** course-materials/s7-factory/mini-project-7.md (brief +
acceptance bar); docs/runbook.md. **Checkpoint tags:** s7-mp7-start,
s7-mp7.

---

## Upload notes for the instructor

- Lecture numbering continues the course convention (X.Y); durations are
  estimates from the recording scripts - set real lengths after recording.
- Every "Checkpoint tag" already exists in the course repo; learners
  `git checkout <tag>` to catch up. All Section 7 tags point to the
  factory-complete state because this section operates the finished factory
  instead of building files lesson by lesson (same precedent as lessons
  2.5a/3.2a, which changed no files).
- Ship each lecture's prompts-and-commands PDF from
  course-materials/s7-factory/prompts-and-commands.md, split per lecture.
- The course landing page promises a free-update lecture connecting Codex
  to a live Jira Cloud site. Lecture 7.4 plus docs/jira-api-tokens.md
  covers the live-Jira path (scoped read/write tokens, gateway URL); if you
  want the Atlassian sign-in variant as its own lecture, record it as 7.4a
  using that doc - no new build work is needed.
- Recording standards (intro/outro, masks, pause cards, orange boxes,
  audio check) are in each lesson file's script and follow the course rule
  books.
