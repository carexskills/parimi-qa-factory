# s7-l6 — Maintenance: runbook, rotation and drift

## Slides

**Slide 1 — Title.** "Maintenance: runbook, rotation and drift." Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** A factory that only its builder
can repair is not production. The repair manual lives in the repo: token
rotation steps, the model-availability probe, environment resets, and the
escalation rules. Secrets expire (Nov 29, 2027 for the course tokens);
drift is found by the nightly job, not by a surprised human.
[Diagram: runbook -> rotate -> probe -> reset -> escalate.]

**Slide 3 — Close.** Learner task + course wrap.

## Video plan

- Opening: docs/runbook.md rendered, then a live walk of one real repair
  (the 'issue does not exist' Jira 404 diagnosis) following the runbook.
- No long waits.
- This is the section finale: end with the whole-factory recap slide
  sequence and the learner's capstone deliverable.

## Script

[SCREEN: docs/runbook.md table of contents.]
"This file is the difference between a demo and production. Everything that
ever broke in this factory - [HIGHLIGHT: the symptom list] - has its symptom
on the left and its fix on the right. Last lesson of the section: we
maintain the machine we built."

[SCREEN: the 'issue does not exist' section.]
"Watch a real repair by the book. Symptom: Jira says 'issue does not exist'
for PP-8. [SCREEN: terminal, the failing curl.] Runbook says: scoped tokens
must call the gateway, not the site URL. [ZOOM: the api.atlassian.com/ex/jira/
URL.] Same token, gateway URL - [SCREEN: the ticket JSON returns.] Fixed by
reading our own documentation."

[SCREEN: docs/jira-api-tokens.md.]
"Rotation is a dated chore, not a mystery. [HIGHLIGHT: expires 2027-11-29.]
When the day comes: new scoped token, gh secret set, delete the old one,
and the keepalive run proves it within the hour. Production note for your
portfolio: a real shop would put this under a dedicated automation user
with least privilege - the course uses the course admin, and the docs say
so plainly."

[SCREEN: docs/codex-in-ci.md, the probe command.]
"Models change under you. When codex starts 404ing, you do not guess model
names - you ASK THE KEY. [ZOOM: the /models probe command.] One command
prints what this key may use; pin CODEX_MODEL to a codex-family entry. We
hit exactly this during the build."

[SCREEN: the GHCR cleanup section + environments/reset.sh.]
"Old digests accumulate; the runbook keeps the last ten. Test data
accumulates; the reset script rebuilds every environment in about a minute.
[SCREEN: run reset.sh live.] Watch: down, rebuild, seed, smoke. That minute
is why test data never needs debugging."

[SCREEN: the full repo tree.]
"Step back: intake, agents, gates, reports, bounds, and a manual. That is
the whole factory - and every piece of it is files you have now read."

**Learner capstone task.** Pick one symptom from the runbook, reproduce it
(deliberately revoke nothing destructive: use the probe on a wrong URL),
and fix it using ONLY the runbook. Deliverable:
`repair-<symptom>-<yourname>.md` with the symptom, the runbook section, and
the before/after evidence.

[Outro + section close: permanent course outro.]

## Resources

- docs/runbook.md, docs/jira-api-tokens.md, docs/codex-in-ci.md
- environments/reset.sh
- The nightly-drift workflow (docs badge/matrix maintenance)
