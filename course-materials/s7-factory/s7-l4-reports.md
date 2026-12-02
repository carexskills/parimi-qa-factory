# s7-l4 — Reports: evidence people can trust

## Slides

**Slide 1 — Title.** "Reports: evidence people can trust." Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** Every run ends with four pieces
of evidence: a Jira comment on the ticket, labels showing the state, Actions
artifacts (Playwright report, plan, generated tests), and the run summary.
A report that cannot be checked against the run is not a report.
[Diagram: run -> comment + labels + artifacts + summary.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Opening: the Jira ticket view after a full factory run (finished product):
  comment, labels, status.
- No long waits; this lesson is a guided read of real output.
- Mask: none needed; comments contain no emails (factory writes run URLs and
  ticket IDs only).

## Script

[SCREEN: PP-8 with the factory comment thread.]
"Everything you see in this comment came from one script at the end of one
run. [HIGHLIGHT: the run URL in the comment.] Click it - [SCREEN: the
Actions run opens] - and the evidence chain holds: ticket to comment to run
to artifacts. That chain is the lesson."

[SCREEN: the report job in factory.yml, then scripts/jira-writeback.cjs.]
"The write-back is plain REST. [ZOOM: the three Jira calls - comment,
labels, transition.] One script, three Jira calls, and every call echoes a
one-line JSON receipt into the log. [HIGHLIGHT: {\"labelled\": ...}.] When
someone asks 'did the label actually change?', the log answers."

[SCREEN: the run summary page.]
"GitHub gives you the summary free. The factory writes one markdown table:
stages, results, digest. Teach the habit: the summary is the first thing a
stranger reads."

[SCREEN: the artifacts panel of a run.]
"And the artifacts are the second. [HIGHLIGHT: agent-evidence and
run-manifest.] Predict: which artifact does a reviewer open when the healer
changed a test?" [PAUSE 5s.] "agent-evidence - the healed file under
tests/, next to the plan it implements under specs/plans/."

[SCREEN: nightly-drift.yml and scripts/drift-check.cjs.]
"Reports rot. The nightly job starts uat and prod-sim side by side and
compares the runtime shape: image, app version, flags, settings.
[ZOOM: scripts/drift-check.cjs.] When something drifts, the factory writes
the diff straight onto the Jira ticket. Yesterday's green is checked again
tonight."

**Learner task.** Take any factory run and produce the four-piece evidence
set for it as links in one file. Deliverable: `evidence-<runid>-<yourname>.md`
with the comment link, label state, artifact list, and summary screenshot.

[Outro.]

## Resources

- scripts/jira-writeback.cjs (comment, label, transition, defect, result)
- scripts/drift-check.cjs and .github/workflows/nightly-drift.yml
- docs/jira-api-tokens.md (read/write token split, scoped-token gateway)
- Reference run: promote 46315811739 (summary format)
