# MP7 Walk — solution walkthrough: a real run on PP-8 (v2.0 script)

## Slides

**Slide 1 — Title.** "Mini project 7 walkthrough: PP-8, dispatch to merge."
Navy/gold, SIA.

**Slide 2 — Close.** "Now your ticket." + acceptance bar recap.

## Video plan

- One real factory run on PP-8, filmed live in order. Nothing staged; the
  run the student watches is the run that happened. Long CI waits get pause
  cards, never speed-ups.
- Filming prep: PP-8 must sit in "Ready for testing" with NO agent labels
  (remove agent-done and agent-failed; keep parimipractice and sign-in).
  Check LLM quota first - run 46315373074 died of quota on 2026-12-01; do
  not film until the provider account shows headroom.
- Every step explained in order, assuming nothing. Mask: tokens and emails
  never on screen.

## Script

[SCREEN: the PP-8 ticket before: status Ready for testing, labels only
parimipractice and sign-in.]
N01: "This is the walkthrough: one real run of the factory on ticket PP-8,
from dispatch to merge. Every step, in order, and nothing rehearsed - the
run you watch is the run that happened. Here is the ticket before we
start: status Ready for testing, and no agent labels. Intake will only
claim a ticket that looks exactly like this."

[SCREEN: terminal.]
N02: "Dispatch. One command: run the factory workflow, with the ticket
input set to PP-8. [COMMAND: gh workflow run factory.yml -f ticket=PP-8]
And to prove the queue, dispatch it a second time, right away. [COMMAND:
same command again] Two runs, one ticket. Watch what happens."

[SCREEN: gh run list - first run in progress, second run queued/pending.]
N03: "There it is: the first run is in progress, the second sits queued
behind it. Not failed, not parallel - waiting. That is the concurrency
group from lesson 7.5 doing its job: one ticket, one run."

[SCREEN: the intake job log, then the PP-8 ticket showing the agent-running
label.]
N04: "Intake runs first. Its query asks Jira for the oldest ticket in
Ready for testing with no agent labels - and PP-8 is exactly that. Now the
claim: the agent-running label. [SCREEN: the ticket] There. From this
moment, no other run will touch PP-8 until this run ends."

[SCREEN: the agent job log: plan file written, then the generated specs.]
N05: "The agent job. Watch the order, because the order is the design: the
plan file first - [HIGHLIGHT: specs/plans/pp-8-plan.md in the log] - then
the generated tests, one spec per rule in the plan. If a test fails
because the test is wrong, the healer rewrites the test - up to the cap,
never past it. Count the rounds with me as they go by."

[SCREEN: pause card - 'the run is working - we pause here' - then the
finished run: jobs green or the honest outcome.]
N06: "The run has ended. [SCREEN: the PR the run opened in
parimi-qa-factory] Here is the pull request the factory opened: the plan,
the generated specs, the results. Read it the way a reviewer reads it. The
healed-tests list is the part to interrogate - each entry says: this
failure was the test's fault, and here is the rewrite."

[SCREEN: the PP-8 ticket: the factory comment with the run link and the
outcome labels.]
N07: "And the write-back, exactly as lesson 7.4 built it: the comment with
what happened and the run link, and the labels telling the outcome. The
ticket now reads itself."

[SCREEN: the PR, the review comment being typed, then the merge.]
N08: "The last step is mine, and it is a human step on purpose. My review
comment names the single most important thing I verified: [TYPE: the
review comment - e.g. that every healed test traces to a rule in the plan,
not a hidden product change.] Satisfied - merge. [CLICK: merge] The ticket
went from Ready for testing to a merged pull request, and no human wrote a
line of test code."

[SCREEN: close card.]
N09: "That is the whole loop, live: dispatch, claim, plan, generate, heal
within the cap, pull request, write-back, review, merge. Now it is your
ticket, your run, your review. The acceptance bar is in the brief - meet
all four lines."

[Outro.]

## Filming notes (not on screen)

- If the run fails for an environment reason (quota, app down), keep
  filming: follow the 7.6 runbook on camera and continue - the brief makes
  that part of the exercise. Only re-dispatch from a clean state.
- If PP-8 ends agent-failed with a linked Bug ticket, that is a valid,
  honest outcome; the acceptance bar names it.
- The second dispatch (N02/N03) proves acceptance-bar item 4 on camera;
  cancel the queued second run after the first finishes so it does not
  start against an already-labelled ticket.
- After merge, restore PP-8's labels for the course's steady state (or
  leave agent-done; decide with the course account owner at filming).

## Resources

- MP7 brief PDF (same as the Brief lecture)
- Reference: the filmed run's link, added to the lecture description after
  filming

## Grounding notes (for review, not on screen)

- Intake claim order and JQL: jira-intake.cjs lines 97-111 and 20-23
  (verified 2026-12-02).
- Plan-then-generate order: visible in merged PR #3's files
  (specs/plans/pp-4-plan.md plus generated specs) and the agent job layout
  in factory.yml (verified 2026-12-02).
- Second-dispatch queueing: factory.yml concurrency group per ticket,
  cancel-in-progress: false (verified lines 25-27, 2026-12-02); gh run
  list shows queued vs in_progress.
- Write-back shape: scripts/jira-writeback.cjs comment + label calls
  (verified 2026-12-02) and the live PP-8 thread from run 46545162531.
- Quota risk: run 46315373074 failed on 2026-12-01 with "Quota exceeded";
  filming must wait for provider headroom.
