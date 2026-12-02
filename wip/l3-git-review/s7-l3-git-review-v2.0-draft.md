# s7-l3 — Git review: branches, PRs and gates (v2.0 DRAFT, empty-folder build)

## Slides

**Slide 1 — Title.** "Git review: agent branches, PRs and gates." Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** An agent works exactly like a
junior teammate: its own branch factory/<ticket>, a pull request, required
checks, and a human merge. A secret scan runs on every push. No agent
merges its own code. [Diagram: agent branch -> PR -> checks (secrets scan,
suite) -> human merge -> main.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Hook: the real merged factory PR #3 (55 files, Gitleaks check green,
  merged by a human). Logged-out GitHub pages (repo is public).
- Short lesson from the real workflow files: branch step, PR-create step,
  gitleaks job.
- Then one continuous build from an empty folder: a mini review-gate kit
  (git repo, branch convention, the pinned gitleaks ci.yml), proven on
  camera by planting a fake AWS-format key and watching the
  scan catch it locally.
- Mask: tokens never on screen (env var names only). The planted key is
  AWS's published documentation example, fake by construction.
- No long waits; no credit dependency (no factory run needed - PR #3 and
  the workflow files already exist).

## Script

[SCREEN: the merged PR #3 page (carexskills/parimi-qa-factory/pull/3),
the file list.]
N01: "Fifty-five files, generated or changed by agents, and not one line
reached main without a pull request and a green check. [HIGHLIGHT: the
purple merged box.] Today: why agent code gets more review discipline,
not less - and you will build the gate yourself, from an empty folder."

[SCREEN: factory.yml, the branch step (line 61:
branch=factory/$(echo "$TICKET" | tr 'A-Z' 'a-z')).]
N02: "The agent never touches main. [ZOOM: the branch line.] One ticket,
one branch, lowercased, named so you can find it from Jira in one search.
Factory slash pp-4 is the branch for ticket PP-4. That convention is the
whole audit trail."

[SCREEN: factory.yml, the report step (lines 605-620): the PR body
heredoc and gh pr create --base main --head "$BRANCH".]
N03: "When the run goes green, the factory opens the PR itself: agent
status, the ladder it passed, and the run link. [ZOOM: the healed-tests
line.] And if the healer touched any test, the PR body lists those files,
marked human review needed. Why list healed tests and not just the new
ones? Pause and decide. [PAUSE 5s.] Because a healed test is a claim that
a failure was a test bug. The reviewer's whole job is checking that
claim."

[SCREEN: PR #3 checks tab: Gitleaks pass, 9 seconds. Then ci.yml, the
gitleaks job.]
N04: "Every push, a secret scan. [ZOOM: the pinned version and its
sha256 check in ci.yml.] The workflow downloads one exact gitleaks
release and verifies its checksum before it runs - supply-chain hygiene
in three lines. [ZOOM: gitleaks git --redact --verbose.] Default rules,
no allowlist, redacted output. If the agent ever writes a real token,
this job goes red, the branch never goes green, and nobody merges red."

[SCREEN: terminal, empty folder.]
N05: "Your turn. Empty folder. Make s7-review, step in, and make it a git
repository. [COMMAND: mkdir s7-review && cd s7-review] [COMMAND: git
init -b main] One flag, minus b main: the default branch is main from the
first commit, the same name the factory targets. Now the branch
convention you just saw: [COMMAND: git checkout -b factory/pp-1] Ticket
PP-1, branch factory slash pp-1. An agent's branch looks exactly like a
teammate's."

[SCREEN: editor; new file .github/workflows/ci.yml.]
N06: "Now the gate. New file, .github/workflows/ci.yml. [TYPE, line by
line: name CI; on push; permissions contents read; one job gitleaks on
ubuntu-latest; checkout with fetch-depth 0 so the scan sees the full
history; the install step pinned to gitleaks 8.30.1 with its sha256;
then the scan step, gitleaks git --redact --verbose.] This is the same
job the factory runs, copied line for line - a gate you understand is a
gate you trust."

[SCREEN: terminal: commit a file containing the AWS documentation example
key on the branch; download the pinned gitleaks tarball, sha256sum -c,
run ./gitleaks git --redact --verbose . and watch it exit red naming the
leak; remove the key, re-run, green.]
N07: "Prove it before CI ever runs. Commit a file with an AWS-format
access key - fake by construction, real in pattern, and exactly what
the default rules catch. [COMMAND: the curl, the sha256sum
--c, then ./gitleaks git --redact --verbose .] Red. It names the rule and
the line, with the secret itself redacted. Undo the commit, scan again.
[SCREEN: the green exit.] That loop, plant and catch, is the whole
concept: the scan is not a promise, it is a test you can run."

[SCREEN: PR #3, the merge box and the green check; then
docs/my-rules.md, line 10.]
N08: "Suite green, scan green - and still a human clicked merge.
[HIGHLIGHT: the merged box.] The factory's own rule file says it in one
sentence: nothing merges unless the gate is green, and high-risk changes
need a human approval. The factory proposes; people dispose. In
production you would also turn on branch protection with required checks,
and CODEOWNERS review on the workflow files themselves, so the agent
cannot edit its own gate."

[SCREEN: rule card.]
N09: "An agent is a junior teammate with perfect recall: its own branch,
a pull request, green checks, a human merge. You have seen the real PR,
read the real workflow, and built the gate with your own hands. Your
turn."

**Learner task.** Build the mini review-gate kit in your own empty
folder: git repo on main, a factory/<ticket> branch, and the pinned
gitleaks ci.yml. Prove it locally with the plant-and-catch loop from the
lesson. Then open the factory's merged PR #3
(github.com/carexskills/parimi-qa-factory/pull/3) and write a one-line
review comment naming the single most important thing you would verify
before merging. Deliverable: the kit plus
`review-comment-<yourname>.md`.

[Outro.]

## Resources

- The mini review-gate kit from this lesson (in the code zip): ci.yml
  (pinned gitleaks job), the plant-and-catch commands
- S7-Prompts-Commands-7.3.pdf
- .github/workflows/ci.yml (the factory's real gitleaks job)
- .github/workflows/factory.yml (branch step, line 61; report/PR-create
  step, lines 605-620)
- The merged PR #3 as the reference example
- docs/my-rules.md (line 10: nothing merges unless the gate is green)

## Grounding notes (for review, not on screen)

- PR #3 "factory: PP-4": MERGED 2026-12-02 06:09 UTC, 55 files, body
  carries agent status green, ladder (preview smoke -> int agent + full
  -> uat full -> prod-sim readonly), run 46582684672. Checks on the PR:
  Gitleaks pass 9s (run 46778189725). Verified via gh 2026-12-02.
- PR #3's body has NO healed-tests line (status green, no healed files).
  The healed-tests list is taught from factory.yml lines 605-613 (the
  `if [ -n "$HEALED" ]` branch), not shown on this PR. N03 wording is
  written so it claims the mechanism, not a screenshot of it.
- Branch name: factory.yml line 61 lowercases the ticket
  (factory/pp-4), so all on-screen branch names are lowercase. The old
  v1 script implied factory/$TICKET verbatim; fixed.
- PR create: factory.yml line 617, gh pr create --base main --head
  "$BRANCH" (verified 2026-12-02).
- Gitleaks job: ci.yml lines 10-34, on push, permissions contents: read,
  checkout fetch-depth 0, pinned GITLEAKS_VERSION 8.30.1 with
  GITLEAKS_SHA256 551f6fc8...70eb, scan `gitleaks git --redact --verbose .`
  (verified 2026-12-02).
- Planted secret for N07: AWS's published documentation example
  (AKIAIOSFODNN7EXAMPLF - the AWS docs example with its last character changed, since gitleaks 8.30.1 allowlists EXAMPLE), caught by gitleaks default rules, real in
  pattern only. Filming must verify the local catch on camera before the
  take is accepted; gitleaks 8.30.1 linux_x64 tarball downloaded from the
  GitHub release with the same sha256 the workflow pins.
- "Suite green": on PR #3 the only PR check is Gitleaks; the ladder ran
  inside factory run 46582684672, linked from the PR body. N08's
  "suite green, scan green" refers to that pair - film the PR body ladder
  line plus the checks tab, not a checks tab with a suite entry (there
  isn't one).
- Old v1 resource claims corrected: no PR template file exists in the
  repo (dropped); no branch-protection doc exists (the CODEOWNERS and
  required-checks advice stays as spoken production guidance in N08,
  sourced from my-rules.md line 10, not cited as a doc).
- docs/runbook.md branch-protection recommendations: does not exist;
  removed from Resources.
