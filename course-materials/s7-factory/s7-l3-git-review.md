# s7-l3 — Git review: branches, PRs and gates

## Slides

**Slide 1 — Title.** "Git review: agent branches, PRs and gates." Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** An agent works exactly like a
junior teammate: its own branch factory/<ticket>, a pull request, required
checks, and a human merge. Gitleaks scans every push. No agent merges its
own code. [Diagram: agent branch -> PR -> checks (secrets scan, suite) ->
human merge -> main.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Opening: the PR #1 page, merged, checks green (finished product).
- Short lesson: no long waits, no recording pause except optional PR-check
  completion (~1 min).
- Deliverable for Resources: the PR template snippet + the ci.yml gitleaks job.

## Script

[SCREEN: the merged PR #1 with its file list.]
"Twenty-three files, all generated or changed by agents, and not one line
reached main without a pull request and green checks. [HIGHLIGHT: the merge
box.] Today: why agent code gets MORE review discipline, not less."

[SCREEN: factory.yml, the branch step.]
"The agent never touches main. [ZOOM: git checkout -b factory/$TICKET.] One
ticket, one branch, named so you can find it from Jira in one search."

[SCREEN: the PR creation step.]
"When the run goes green, the factory opens the PR itself: agent status,
the ladder it passed, and the run link. And if the healer touched any test,
the PR body lists those files, marked human review needed. Why list healed
tests and not just the new ones? Pause and decide." [PAUSE 5s.] "Because a
healed test is a claim that a failure was a test bug. The reviewer's whole
job is checking that claim."

[SCREEN: the gitleaks job in .github/workflows/ci.yml.]
"Every push, a secrets scan. [ZOOM: the gitleaks step.] Default gitleaks
rules, no allowlist, no exceptions. If the agent ever writes a real token,
this job goes red, the branch never goes green, and nobody merges red."

[SCREEN: a PR checks page going green.]
"Suite green, scan green - and still a human clicks merge. [HIGHLIGHT: the
merge button.] The factory proposes; people dispose. In production you would
also require CODEOWNERS review on the workflow files."

"Prediction: the agent's branch has a failing check. What can the agent do
about it?" [PAUSE 5s.] "Push a fix to its own branch - or stop and write a
defect. What it can never do is merge."

**Learner task.** Open the PR the factory created for a practice ticket and
write a one-line review comment naming the single most important thing you
would verify before merging. Deliverable: `review-comment-<yourname>.md`.

[Outro.]

## Resources

- .github/workflows/factory.yml (branch + PR steps)
- .github/workflows/ci.yml (gitleaks job)
- The merged PR #1 as the reference example
- docs/runbook.md (branch protection recommendations for production)
