# s7-l6 — Maintenance: runbook, rotation and drift (v2.0 DRAFT, empty-folder build)

## Slides

**Slide 1 — Title.** "Maintenance: runbook, rotation and drift." Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** A factory that only its builder
can repair is not production. The repair manual lives in the repo: symptoms
on the left, fixes on the right. Secrets expire on a date you know; models
change under you; schedules silently skip. Maintenance is how you notice.
[Diagram: runbook -> probe -> rotate -> drift.]

**Slide 3 — Close.** Learner capstone task + course wrap.

## Video plan

- Hook: a real maintenance failure from the course factory's own history -
  the night the nightly job silently never ran.
- One live repair by the book (Jira 404 gateway fix - works without OpenAI
  credits; uses the Jira token).
- Then one continuous build from an empty folder: RUNBOOK.md, probe.sh,
  drift.yml - every command and line explained for a student who knows
  nothing.
- CREDIT NOTE (decide before filming): the /models probe needs a valid
  OpenAI key. Course accounts are dry (balance $0) but /v1/models only
  needs a VALID key, not credit. If the course key is revoked/expired too,
  film the probe command against the docs text and say so on screen.
- Mask: tokens never on screen (env var names only).
- Section finale: end with the whole-factory recap + permanent course outro.

## Script

[SCREEN: docs/runbook.md, the failure playbook entry "Scheduled runs
silently skipped" with the 2026-11-29/30 note.]
N01: "This factory had a failure with no error message. Overnight,
November twenty-ninth to thirtieth, the nightly drift job simply never
ran. Nothing crashed. GitHub's scheduler is best-effort, and under load it
drops fires. The bug was silence - and the only reason we know is that
someone looked. This lesson builds the maintenance layer that makes
looking a system, not a habit - from an empty folder, every line yourself."

[SCREEN: docs/runbook.md rendered, the symptom/fix table.]
N02: "This file is the difference between a demo and production. Every
symptom that ever broke this factory - [HIGHLIGHT: the symptom list] - has
its symptom on the left and its fix on the right. Secrets carry their
expiry dates. The failure playbook carries the scars. You will start your
own copy in a minute."

[SCREEN: terminal, a curl for an issue key that does not exist: Jira
answers 404 with "Issue does not exist or you do not have permission to
see it".]
N03: "First, one repair by the book. Jira answers four-oh-four: issue
does not exist, or you do not have permission to see it. Misleading words
- and this factory's docs carry the scar. [SCREEN: docs/jira-api-tokens.md,
the gateway rule.] When every issue answers like this after a switch to
scoped tokens, the cause is not permissions: scoped tokens only work
through the Atlassian gateway, never the site URL. [ZOOM:
api.atlassian.com/ex/jira/ and the cloud id from _edge/tenant_info.] Same
account, gateway address - [SCREEN: terminal, the ticket JSON returns.]
Fixed by reading our own documentation. Hold onto this repair - it becomes
the first row of your runbook."

[SCREEN: terminal, empty folder.]
N04: "Empty folder. Make s7-maintenance, step in. [COMMAND: mkdir
s7-maintenance && cd s7-maintenance] First file: RUNBOOK.md. [COMMAND:
touch RUNBOOK.md] And the first row is the repair you just watched.
[SCREEN: editor; TYPE the row: symptom - Jira 404 issue does not exist;
cause - scoped token on the site URL; fix - call the gateway with the
cloud id.] A runbook row is written the day the repair happens, in the
same sitting. That is the whole discipline."

[SCREEN: editor; new file probe.sh.]
N05: "Second file: probe.sh. Models change under you. When your agent
starts 404ing, you do not guess model names - you ask the key. [TYPE, line
by line: the curl to api.openai.com/v1/models with the Authorization
header from OPENAI_API_KEY, piped to jq -r '.data[].id'.] One command
prints every model this key may use. The factory pins its model in a repo
variable called CODEX_MODEL - [SCREEN: docs/codex-in-ci.md, the variable] -
and this probe is how you choose what to pin."

[SCREEN: terminal: bash probe.sh prints the model list.]
N06: "Run it. [COMMAND: bash probe.sh] There is the list. [HIGHLIGHT: the
codex-family entries.] When the pinned model disappears from this list,
the fix is a new pin, not a new guess. Add the second row to your runbook:
symptom - agent 404s on a model name; fix - run the probe, re-pin
CODEX_MODEL."

[SCREEN: docs/jira-api-tokens.md, the expiry line.]
N07: "Rotation is a dated chore, not a mystery. [HIGHLIGHT: expires
Nov 29, 2027.] When the day comes: create a new scoped token, set the
secret, delete the old one - and the next scheduled run proves it within
the hour. Third runbook row: the rotation steps, copied from the doc
while you can still read them. Production note for your portfolio: a real
shop runs this under a dedicated automation user with least privilege;
the course uses the course admin, and the docs say so plainly."

[SCREEN: editor; new file .github/workflows/drift.yml.]
N08: "Last file: drift.yml, the job that looks when nobody is looking.
Two triggers. [TYPE: schedule with a nightly cron, then
workflow_dispatch.] Remember the opening story: the schedule alone is
best-effort, so the manual trigger is not a convenience - it is the backup
you fire from an external scheduler. The job runs the probe and the
checks, and a drift is a loud failure, never a quiet log line. [TYPE the
job step that runs bash probe.sh.] Small here; the real factory's nightly
compares live environments against the repo, same shape."

[SCREEN: rule card.]
N09: "A factory that only its builder can repair is not production. You
now hold the whole machine: intake, agents, gates, reports, bounds - and
a manual. Your turn."

**Learner capstone task.** Build the mini maintenance kit in your own
empty folder: RUNBOOK.md with three rows, probe.sh, drift.yml. Then pick
one symptom from the real runbook, reproduce it safely (run the probe
against a wrong URL - revoke nothing), and fix it using ONLY the runbook.
Deliverable: the kit plus `repair-<symptom>-<yourname>.md` with the
symptom, the runbook section, and before/after evidence.

[Outro + section close: permanent course outro.]

## Resources

- The mini maintenance kit from this lesson (in the code zip):
  RUNBOOK.md starter, probe.sh, drift.yml
- S7-Prompts-Commands-7.6.pdf
- Reference: docs/runbook.md (symptom/fix table, failure playbook)
- Reference: docs/jira-api-tokens.md (gateway rule, expiry 2027-11-29)
- Reference: docs/codex-in-ci.md (probe, CODEX_MODEL)
- Reference: scripts/env.sh reset case (down -v, up -d, wait_for_health)

## Grounding notes (for review, not on screen)

- Scheduler skip: docs/runbook.md failure playbook lines 104-109 - "GitHub's
  scheduler is best-effort and drops fires under load - observed overnight
  2026-11-29/30" (verified 2026-12-02).
- Token reality (verified 2026-12-02): the course filming token is
  CLASSIC - it returns 200 on BOTH the site URL and the gateway, so the
  scoped-token 404 cannot be re-enacted with it. The on-camera 404 uses a
  nonexistent issue key (PP-9999), which returns the byte-identical
  message "Issue does not exist or you do not have permission to see it."
  (verified). The narration teaches the scoped-token case from the doc;
  the gateway call on camera is real (classic tokens also work through
  the gateway, verified PP-14 200 both ways).
- Gateway rule: docs/jira-api-tokens.md line 28 -
  https://api.atlassian.com/ex/jira/<cloudId>/rest/api/3/... (verified
  2026-12-02); token expiry Nov 29, 2027 (line 48).
- Probe: docs/codex-in-ci.md line 30 - curl -s
  https://api.openai.com/v1/models -H "Authorization: Bearer
  $OPENAI_API_KEY" | jq -r '.data[].id' (verified 2026-12-02). Model pin
  lives in the CODEX_MODEL repo variable; course key's model is
  gpt-5.3-codex.
- codex login note: runbook secrets table line 56 - codex 0.172 does not
  attach OPENAI_API_KEY by itself; the agent job runs
  `printenv OPENAI_API_KEY | codex login --with-api-key` first.
- env.sh reset case (lines 65-70): down -v, up -d, wait_for_health -
  reference only in v2.0 (the empty-folder kit has no compose stack).
- drift-check.cjs compares uat (8790) and prod-sim (8791) live versions
  against the repo - the "real factory's nightly" referenced in N08.
- Jira token used for N03's repair expires Dec 9 - rotate early if
  filming nears it.
- probe.sh will ship in the code zip and be syntax-checked before filming.
