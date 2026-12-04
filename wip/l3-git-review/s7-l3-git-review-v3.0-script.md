# 7.3 Git review: branches, PRs and gates - v3.0 hands-on script
Same story and beats as v2.0 (grounding notes there still apply: PR #3, factory.yml line 61 branch step + 605-620 PR step, ci.yml pinned gitleaks 8.30.1), restructured per the 2026-12-03 hands-on rule: title card, short LIVE preview first, every file built by Codex from a pasted prompt, instructor never types file contents. Shell COMMANDS are typed live in the terminal (as accepted in 7.2 v3.x); the one judgment call: the planted fake key is planted with a terminal echo (a command, not editor typing), so Codex never has to handle a secret-shaped string. Flagged for parent review.

## Narration (for TTS)

N01 (over live preview): Fifty-five files, generated or changed by agents - and not one line reached main without a pull request and a green check. Today: why agent code gets more review discipline, not less. And you will build the gate yourself, from an empty folder.

N02 (the branch rule, real workflow): The agent never touches main. One ticket, one branch, lowercased, named so you can find it from Jira in one search. Factory slash pp-4 is the branch for ticket PP-4. That convention is the whole audit trail.

N03 (the PR step, real workflow): When the run goes green, the factory opens the PR itself: agent status, the ladder it passed, and the run link. And if the healer touched any test, the PR body lists those files, marked human review needed. Why list healed tests and not just the new ones? Pause and decide. Because a healed test is a claim that a failure was a test bug. The reviewer's whole job is checking that claim.

N04 (the gate, real workflow): Every push, a secret scan. The workflow downloads one exact gitleaks release and verifies its checksum before it runs - supply-chain hygiene in three lines. Default rules, no allowlist, redacted output. If the agent ever writes a real token, this job goes red, the branch never goes green, and nobody merges red.

N05 (setup): Your turn. Empty folder. Make it a git repository whose default branch is main from the first commit - the same name the factory targets. Then the branch convention you just saw: factory slash pp-1. An agent's branch looks exactly like a teammate's.

N06 (prompt A - build the gate): Now the gate, and we do not type it - we prompt it. One prompt describes the same job the factory runs: pinned version, verified checksum, full history, redacted output. Codex writes the file.

N07 (plant and catch, live): Prove it before CI ever runs. Download the exact pinned gitleaks, verify its checksum - then plant a fake key: an AWS-format example, real in pattern, fake by construction. Commit it and scan. Red. It names the rule and the line, with the secret itself redacted. Take the commit back, scan again. Green. That loop, plant and catch, is the whole concept: the scan is not a promise, it is a test you can run.

N08 (close): Suite green, scan green - and still a human clicked merge. The factory proposes; people dispose. In production you would also turn on branch protection with required checks, and CODEOWNERS review on the workflow files themselves, so the agent cannot edit its own gate.

N09 (rule card): An agent is a junior teammate with perfect recall: its own branch, a pull request, green checks, a human merge. You have seen the real PR, read the real workflow, and built the gate with your own hands. Your turn.

## Screen plan (segments; durations are targets, final after takes)

S0 title card ~4.3s (card template, title: "7.3 Git review: branches, PRs and gates")
S1 PREVIEW ~50s, N01: github.com/carexskills/parimi-qa-factory/pull/3 LOGGED OUT (public repo): the merged PR page tour - purple merged box, 55 files, body with agent status + ladder + run link; checks tab: Gitleaks pass 9s.
S2 REAL WORKFLOW ~40s, N02+N03: github.com factory.yml on the web: scroll to the branch step (~line 61), then the report/PR-create step (~lines 605-620) with the healed-tests branch in view.
S3 THE GATE ~30s, N04: ci.yml on GitHub: the gitleaks job - pinned version + sha256 check + `gitleaks git --redact --verbose .`.
S4 SETUP ~25s, N05: terminal, typed live: mkdir s7-review && cd s7-review; git init -b main; git checkout -b factory/pp-1.
S5 PROMPT A ~55s, N06: PROMPT-A-ci-gate.md shown in editor (scroll) -> copy -> paste into codex TUI -> working (ramped) -> ci.yml written -> review scroll (pinned version, sha256, fetch-depth 0, --redact lines in view).
S6 PLANT + CATCH ~50s, N07: terminal, typed live: curl the pinned gitleaks 8.30.1 linux_x64 tarball; sha256sum -c against the pinned checksum; commit a first file (README via echo is fine); echo the AWS docs example key (last char changed, see v2.0 grounding) into leak.txt; git add + commit; ./gitleaks git --redact --verbose . -> RED, names rule + line, secret redacted; git reset --hard HEAD~1 (or rm + amend); re-run -> GREEN.
S7 CLOSE ~20s, N08: PR #3 merged box + checks tab again (the human-merge point), then my-rules.md line 10 in view (local clone, editor).
S8 RULE + close card ~22s, N09 over rule card then close card ("YOUR TURN" tasks), ~18s card tail.

## Prompts (wip/l3-git-review/prompts/)
- PROMPT-A-ci-gate.md: asks Codex to create .github/workflows/ci.yml: name CI, on push, permissions contents: read, one job gitleaks on ubuntu-latest, checkout fetch-depth 0, install gitleaks pinned to 8.30.1 (linux_x64) and verify the release tarball against sha256 551f6fc8...70eb (exact value copied from the factory repo's ci.yml at paste time), then run: gitleaks git --redact --verbose .

## Learner task (close card)
Build the mini review-gate kit: repo on main, factory/<ticket> branch, the pinned gitleaks ci.yml. Prove it locally with plant-and-catch. Then open PR #3 and write a one-line review comment naming the single most important thing you would verify before merging. Deliverable: the kit plus review-comment-<yourname>.md.

## Resources
- The mini review-gate kit (code zip): ci.yml + the plant-and-catch commands
- S7-Prompts-Commands-7.3.pdf
- The factory's real ci.yml gitleaks job and factory.yml (branch step, PR step)
- The merged PR #3 as the reference example
