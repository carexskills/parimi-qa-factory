# s7-l5 — Scaling safely: budgets, concurrency and locks (v2.0, empty-folder build)

## Slides

**Slide 1 — Title.** "Scaling safely: budgets, concurrency and locks."
Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** One ticket, one run. Two runs on
one ticket is a race you already lost. The factory defends in layers: a
concurrency group in CI, a lock label on the ticket, and the provider's
quota as the hard stop.
[Diagram: three layers around a ticket.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Finished product first: the real cost of no control - the quota error from
  a genuine factory run - plus the factory's own controls. Then one
  continuous build from an empty folder, every command and line explained
  for a student who knows nothing.
- Continuity: the lesson reuses the jira() helper from 7.4 and locks the
  same lesson ticket.
- Mask: token and email never on screen (env var names only).

## Script

[SCREEN: the agent log of run 46315373074, the line "ERROR: Quota exceeded.
Check your plan and billing details." about 90 seconds into the run.]
N01: "This is a real factory run dying, ninety seconds in: quota exceeded.
The agent asked for more than the plan allows, and the provider stopped it
mid-flight. Money and time, gone. This lesson builds the controls that stop
this from ever being a surprise - from an empty folder, every line yourself.
There are three layers, and you will build two of them and understand all
three."

[SCREEN: factory.yml lines 25-27, the concurrency block.]
N02: "Layer one lives in the workflow itself. The big factory groups runs by
ticket: one concurrency group per ticket, and cancel-in-progress set to
false. False is the safe choice: a second run for the same ticket waits its
turn instead of killing the run that is already halfway through. We will
write exactly this block into our own workflow."

[SCREEN: scripts/jira-intake.cjs, the LOCK_LABEL and LOCK_MS lines.]
N03: "Layer two lives on the ticket: a label called agent-running. When the
factory starts work it adds the label; while the label is there, no other
run touches the ticket. And because a crashed run could leave the label
behind, a lock older than two hours expires and can be reclaimed. We build a
small version of that now."

[SCREEN: terminal, empty folder.]
N04: "Empty folder again. Make s7-scaling, step in. [COMMAND: mkdir
s7-scaling && cd s7-scaling] One new file: lock.mjs. And we do not start
from zero - the helper that talks to Jira is the one you wrote last lesson.
Copy writeback.mjs from s7-reports and we will grow it. [COMMAND: cp
../s7-reports/writeback.mjs lock.mjs] Same three environment values, same
Basic header, same loud failure."

[SCREEN: editor; lock.mjs gains a lockTicket function: GET the issue's
labels first.]
N05: "A lock is only a lock if you look before you take it. So: GET the
issue, read its labels. [TYPE, line by line.] If agent-running is already
there, we print a receipt that says locked, by whom if Jira tells us, and we
exit with a failure code - a refused lock must be loud, because in CI a
quiet skip looks exactly like success. If the label is free, we PUT the
update that adds it, and print the receipt: locked, the key, by us."

[SCREEN: terminal: first run takes the lock; second identical run is
refused; then the ticket in Jira shows the agent-running label.]
N06: "Prove it. [COMMAND: node lock.mjs lock PP-<lesson ticket>] Receipt:
locked. [COMMAND: the same command again] Refused - the receipt says locked
already, and the exit code is non-zero. [HIGHLIGHT: the exit code.] That is
the race, settled before it starts. [SCREEN: the ticket in Jira] And there
is the label, on the ticket, written by our script."

[SCREEN: editor; the unlock function: PUT with remove.]
N07: "A lock you cannot release is a trap, so the last command is unlock:
the same PUT, the same update block, but remove instead of add. [TYPE, then
COMMAND: node lock.mjs unlock PP-<lesson ticket>] Receipt. [SCREEN: the
ticket] Label gone. Take, refuse, release - the whole life of a lock in
three commands."

[SCREEN: editor; .github/workflows/factory-mini.yml: on workflow_dispatch
with a ticket input; the concurrency block typed line by line.]
N08: "Now layer one, in our own workflow. A manual trigger that takes a
ticket number. Then the two lines that matter [TYPE]: concurrency, group -
factory-mini, dash, the ticket input, so every ticket gets its own queue -
and cancel-in-progress, false, so a second run waits. Compare it with the
real factory's block - [SCREEN: factory.yml lines 25-27 again] - same idea,
same shape, ours is just smaller."

[SCREEN: rule card.]
N09: "And layer three you do not build: the provider's own quota, the hard
stop you saw kill that run in the first minute. You never want to meet it -
layers one and two exist so you do not. One ticket, one run. Your turn."

**Learner task.** Build lock.mjs in your own empty folder. Take a lock on
your course ticket, run the same command again and capture the refusal,
then unlock. Deliverable: `lock.mjs` plus `locks-<yourname>.md` with the
three receipt lines pasted in.

[Outro.]

## Resources

- lock.mjs from this lesson (in the code zip)
- S7-Prompts-Commands-7.5.pdf
- Reference: .github/workflows/factory.yml (concurrency block)
- Reference: scripts/jira-intake.cjs (agent-running lock, 2-hour reclaim)
- Reference run: 46315373074 (the real quota-exceeded failure)

## Grounding notes (for review, not on screen)

- Concurrency: factory.yml has `group: factory-${{ github.event.inputs.ticket
  || 'poll' }}` and `cancel-in-progress: false` (verified at lines 25-27,
  2026-12-02).
- Lock: jira-intake.cjs uses LOCK_LABEL 'agent-running', FAILED_LABEL
  'agent-failed', DONE_LABEL 'agent-done', LOCK_MS = 2 hours, and reclaims
  expired locks by reading 'Factory run started' comments (verified lines
  20-23 and 97-111, 2026-12-02). The lesson builds a simplified take/refuse/
  release version of the same mechanism - no reclaim logic, and the script
  says so by what it omits.
- Quota: run 46315373074's agent log carries "ERROR: Quota exceeded. Check
  your plan and billing details." about 90 seconds into the agent step
  (verified 2026-12-01).
- The lesson ticket is the one created for 7.4's filming (continuity), with
  no intake labels, so the real factory never picks it up.
- lock.mjs will ship in the code zip and be syntax-checked before filming.
