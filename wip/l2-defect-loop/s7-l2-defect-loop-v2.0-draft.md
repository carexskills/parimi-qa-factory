# s7-l2 — The defect loop: planner, generator, healer (v2.0 DRAFT, empty-folder build)

## Slides

**Slide 1 — Title.** "The defect loop: planner, generator, healer." Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** A failing business-rule
assertion is a defect report, not a test fix. The healer works on tests
only, has hard limits, and stops after a bounded number of rounds. The
factory files the bug itself. [Diagram: suite red -> healer rounds (cap)
-> BR assertion still red -> STOP -> Bug filed -> human fixes app ->
next run green.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Hook: the real Bug PP-10 in Jira — written by no human. Filed by the
  factory after run 46618077052 caught [BR-BOOK-03] red on PP-4.
- Short lesson from the real prompt files: planner contract, generator
  rules, healer hard limits (the heart of the lesson).
- The red-to-green arc on the real runs, logged-out GitHub (public
  repo): run 46618077052 (#25, uat/prod-sim SKIPPED - ladder stopped,
  Bug PP-10 filed) then run 46628160586 (#29, full green ladder after
  the app fix). NO live dispatch (credit-blocked; reuse per approved
  plan).
- Then one continuous build from an empty folder: a mini defect-loop
  kit (business rule, requirement, healer prompt with hard limits,
  guard script, defect file) proven on camera by a fake healer edit
  that the guard rejects, ending in a locally filed bug - the same path
  the factory took on PP-4.
- Mask: no tokens on screen (env var names only). Jira filmed signed-in
  (course account); GitHub logged out (public repo).
- No credit dependency: no factory run, no LLM calls.

## Script

[SCREEN: Jira, Bug PP-10: "Factory found app defect on PP-4
([BR-BOOK-03])", labels agent-found, the run link.]
N01: "This bug report was written by no human. [HIGHLIGHT: the
agent-found label.] An agent tested a story, refused to heal a real
defect, hit its stop rule, and filed this bug itself - with the run
link attached. [HIGHLIGHT: the run link in the description.] Today you
learn the loop that made that decision, and you build its safety
machinery yourself, from an empty folder."

[SCREEN: the three prompt files in the repo: .codex/prompts/planner.md,
generator.md, healer.md.]
N02: "The loop has three agents. [ZOOM: planner.md's output contract.]
The planner reads the Jira ticket and writes one plan: numbered
scenarios, each tagged with the business rules it covers - and anything
the ticket claims that the approved rules don't cover lands in a
not-implementable section, not in a test. [ZOOM: generator.md's spec
header rule.] The generator turns each scenario into a Playwright spec
that names its rule ids in the header. No guessing, no orphan tests:
every test traces to a rule."

[SCREEN: healer.md, the hard-limits list.]
N03: "And the healer - the only agent allowed to touch a failing test -
works under hard limits. [ZOOM: each limit as spoken.] It may edit
files in the tests folder only. Never an expected value, never an assertion that names a business
rule. No sleeps, no CSS locators, and never, ever skip or delete a
test: a skipped test hides a failure. And when a failure persists
deterministically, it stops and reports. [PAUSE 2s.] Those limits are
the difference between a healer and a cheater."

[SCREEN: run 46618077052 jobs page (logged out): agent 15 minutes, uat
and prod-sim SKIPPED.]
N04: "Here is what hitting the stop rule looks like. [HIGHLIGHT: the
skipped uat and prod-sim jobs.] The suite went red on a real app
defect, the healer refused to touch the business-rule assertion, the
ladder stopped - no promotion on red - and the report job filed Bug
PP-10 and labelled the story agent-failed. [HIGHLIGHT: the report job.]
The loop's most important output is not green. It is an honest red."

[SCREEN: run 46628160586 jobs page: full green ladder, uat 2m37s,
prod-sim 59s.]
N05: "A human fixed the app, dispatched the same ticket again, and the
same loop ran the full ladder: integration, UAT, production-sim, all
green. [HIGHLIGHT: the green jobs.] Same tests, same healer, same
rules. The app changed - that is the only thing that was allowed to."

[SCREEN: terminal, empty folder.]
N06: "Your turn. Empty folder. Make s7-loop, step in, git init.
[COMMAND: mkdir s7-loop && cd s7-loop] [COMMAND: git init -b main] Now
one business rule, the kind the healer must never edit:
[TYPE: business-rules/BR-DEMO-01.md - 'A booking cannot be cancelled
less than 24 hours before the visit.'] And one failing test that
asserts it: [TYPE: tests/cancel.spec.ts - one test, expects the
cancel button to be hidden inside 24 hours, header comment names
BR-DEMO-01.] This test is red: the demo app lets you cancel anytime."

[SCREEN: editor; new file .codex/prompts/healer.md.]
N07: "Now the healer's leash, written the way the factory writes it.
[TYPE, line by line: task line; edit tests/ only; never touch an
expected value or a BR assertion; no sleeps, no CSS or XPath locators;
never skip or delete a test; if the failure persists, stop and report.]
Short, blunt, and enforceable - a prompt the healer cannot argue with."

[SCREEN: editor; new file guard.sh.]
N08: "A prompt is a promise. This script is the enforcement. [TYPE:
guard.sh - takes the changed file list; rejects anything outside
tests/; rejects any diff that touches a line naming BR-; exits 1 with
the reason.] [COMMAND: bash guard.sh pages/booking.page.ts -> REJECTED:
outside tests/] [COMMAND: bash guard.sh tests/cancel.spec.ts with a
changed BR-DEMO-01 line -> REJECTED: business-rule assertion] Two
attempts, two rejections. The guard, not the model's good intentions,
is what keeps the healer honest."

[SCREEN: terminal; the defect path.]
N09: "So the loop does the honest thing. [COMMAND: bash guard.sh -> red,
round 3 of 3, STOP] The cap is reached, the suite is still red on
BR-DEMO-01, and instead of guessing, the kit files the bug:
[TYPE: defect.md - rule id, what was expected, what the app did, the
run evidence] [COMMAND: cat defect.md] On the factory, this exact file
becomes a Jira bug through one command - node
scripts/jira-writeback.cjs defect PP-4 - which created the real PP-10
you saw at the start. [HIGHLIGHT: defect.md's first line matches
PP-10's description.]"

[SCREEN: rule card.]
N10: "The rule. When the app breaks the rule, the agent stops and
reports - it never edits the test to pass. Your task: write
healer-rules-<name>.md with the three change types a healer may never
make. Next lesson: Git review - how agent code reaches main through
branches, pull requests and gates."

## Learner task
Write `healer-rules-<name>.md` listing the three change types the
healer may never make. (Answer: change the app, change a BR-assertion
or expected value, hide the failure by skipping/deleting a test or
adding a sleep.)

## Evidence checklist (all verified 2026-12-02)
- Bug PP-10: "Factory found app defect on PP-4 ([BR-BOOK-03])", Bug,
  Intake, labels agent-found, links run 46618077052. (Jira API)
- Run 46618077052 (#25, 2026-12-01): agent 09:37-09:52, uat+prod-sim
  SKIPPED; report log lines: defect PP-10 filed, PP-4 labelled
  agent-failed, DECISION "HOLD: app defect [BR-BOOK-03] (Bug PP-10);
  fix the app and re-run". (GitHub API, job 142550021685 log)
- Run 46628160586 (#29): intake/preview/agent/uat/prod-sim/report all
  success; uat 2m37s, prod-sim 59s. (GitHub API)
- healer.md / planner.md / generator.md / jira-writeback.cjs defect:
  quoted verbatim from factory/pp-4.

## Filming needs (next run)
- Stills: PP-10 Jira page; run #25 jobs page (skipped uat/prod-sim);
  run #29 jobs page (green ladder); healer.md limits in editor.
- Takes: empty-folder terminal (mkdir/git init), BR file + spec typing,
  healer.md typing, guard.sh typing + 2 rejections, defect.md + stop.
- Cards: title, rule, close (7.6 card pattern).
