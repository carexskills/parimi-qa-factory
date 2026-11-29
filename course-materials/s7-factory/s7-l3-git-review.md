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
- Deliverable for Resources: the PR template snippet + gitleaks config.

## Script

[SCREEN: the merged PR #1 with its file list.]
"Fifty-five files, all generated or changed by agents, and not one line
reached main without a pull request and green checks. [HIGHLIGHT: the merge
box.] Today: why agent code gets MORE review discipline, not less."

[SCREEN: factory.yml, the branch step.]
"The agent never touches main. [ZOOM: git checkout -b factory/$TICKET.] One
ticket, one branch, named so you can find it from Jira in one search."

[SCREEN: the PR creation step.]
"When the suite passes, the factory opens the PR itself and lists the tests
it added or healed. [HIGHLIGHT: the healed-tests list in the PR body.] Why
does the PR list the healed tests and not just the new ones? Pause and
decide." [PAUSE 5s.] "Because a healed test is a claim that a failure was a
test bug. The reviewer's whole job is checking that claim."

[SCREEN: .gitleaks.toml and the keepalive/drift scan step.]
"Every push, secrets scan. [ZOOM: the allowlist lines.] The only allowlisted
strings are placeholders from docs. If the agent ever writes a real token,
the run dies here, before the PR."

[SCREEN: a PR checks page going green.]
"Suite green, scan green - and still a human clicks merge. [HIGHLIGHT: the
merge button.] The factory proposes; people dispose. In production you would
also require CODEOWNERS review on workflows; the runbook says so."

"Prediction: the agent's branch has a failing check. What can the agent do
about it?" [PAUSE 5s.] "Push a fix to its own branch - or stop and write a
defect. What it can never do is merge."

**Learner task.** Open the PR the factory created for a practice ticket and
write a one-line review comment naming the single most important thing you
would verify before merging. Deliverable: `review-comment-<yourname>.md`.

[Outro.]

## Resources

- .github/workflows/factory.yml (branch + PR steps)
- .gitleaks.toml
- The merged PR #1 as the reference example
- docs/runbook.md (branch protection recommendations for production)
