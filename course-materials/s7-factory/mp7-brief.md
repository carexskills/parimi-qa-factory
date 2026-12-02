# MP7 Brief — Run the factory end to end (v2.0 script)

## Slides

**Slide 1 — Title.** "Mini project 7: run the factory end to end."
Navy/gold, SIA.

**Slide 2 — The mission card.** One ticket, Ready for testing, to a merged
pull request - machine only.

**Slide 3 — Close.** Acceptance bar pointer + walkthrough pointer.

## Video plan

- Finished product first: PP-4's ticket and the merged factory PR #3 in
  parimi-qa-factory. Then the mission, the six steps, the rules, the bar.
- This is a briefing: no build, but every step of the run is explained in
  order, assuming nothing.
- Mask: tokens and emails never on screen.

## Script

[SCREEN: the PP-4 ticket in Jira - factory comment with run link, outcome
labels. Then PR #3 "factory: PP-4", MERGED, in parimi-qa-factory.]
N01: "Everything on this screen was done by the machine you have been
building. The factory picked up ticket PP-4, planned the work, generated
the tests, and opened this pull request - merged the same morning. This
mini project is you, running that machine end to end on a real ticket. No
new code. Just proof that what you built works when nobody is watching."

[SCREEN: mission card.]
N02: "Your mission in one sentence: take a ticket from Ready for testing to
a reviewed, merged pull request - using only the factory. Your team lead
does not want it tested by hand. That is the whole point."

[SCREEN: the six steps as a checklist; each line appears as it is said.]
N03: "Six steps. One: pick your ticket - the course practice ticket PP-8, or
any ticket of yours that sits in Ready for testing with none of the agent
labels. Two: dispatch the factory at it, with the ticket input - and watch
intake claim it: the agent-running label appears on the ticket. Three:
follow the agent job - the plan file appears first, then the generated
tests; count how many heal rounds the suite needed, if any. Four: read the
pull request it opens - slowly. Pay attention to the healed-tests list:
every entry is a claim that a failure was the test's fault, and claims need
a reviewer. Five: read the ticket - the comment, the labels, the run link.
Six: merge the pull request only if your review is honestly satisfied - or
leave a review comment saying what you need changed."

[SCREEN: the three rules.]
N04: "Three rules, and they are not negotiable. No hand edits to generated
tests - if a test is wrong, change the spec, the rules or the prompt files
and let the generator regenerate. No merging with a red check. And no
raising the healer cap to get to green. The factory's honesty is the
product."

[SCREEN: the acceptance bar, four lines.]
N05: "You pass when four things are true. The ticket shows the factory's
comment with the run link, and its labels match the outcome - agent-done,
or agent-failed with a linked Bug ticket. The pull request is merged by
you, with a review comment naming the single most important thing you
verified. The run's artifacts - agent-evidence and run-manifest - are
downloaded and kept. And a second dispatch for the same ticket, fired
while the first was running, stayed queued behind it - and you can explain
which bound held it. The next video is the walkthrough: a real run on
PP-8, every step. Your turn after that."

[Outro.]

## Resources

- MP7 brief PDF (mini-project-7.md, updated to the v2.0 lesson vocabulary:
  ticket choice by status + agent-label absence, evidence = the run's
  artifacts)

## Grounding notes (for review, not on screen)

- PR #3 "factory: PP-4" in carexskills/parimi-qa-factory: state MERGED,
  merged 2026-12-02 06:09 UTC by sbparimi (course account), files include
  requirements/PP-4.md, specs/plans/pp-4-plan.md, six generated booking
  specs, and allure-results (verified via gh, 2026-12-02).
- Intake JQL (jira-intake.cjs line 98, verified 2026-12-02): project = PP,
  status "Ready for testing", and labels empty or none of agent-running /
  agent-failed / agent-done, oldest first. No qa-agent label requirement
  exists - the old brief text claiming one was corrected in
  mini-project-7.md.
- Dispatch: `gh workflow run factory.yml -f ticket=<id>` matches
  factory.yml's workflow_dispatch ticket input (verified 2026-12-02).
- Concurrency queue behavior: factory.yml concurrency group per ticket,
  cancel-in-progress: false (verified lines 25-27, 2026-12-02).
