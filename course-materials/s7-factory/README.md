# Section 7 — The unattended QA factory: lesson materials

Instructor materials for the capstone section, built from the real factory in
this repository. One file per lesson; each holds slides, the video plan, the
recording script, and the resource list.

| Lesson | Title | Finished product shown in the opening |
|---|---|---|
| s7-l1 | CI/CD: the stage ladder and build-once promotion | A green promote run: one digest through preview -> int -> uat -> prod-sim |
| s7-l2 | The defect loop: planner, generator, healer | A ticket tested by agents with a defect comment written back to Jira |
| s7-l3 | Git review: branches, PRs and gates | The factory/pp-8 PR with checks and the healed-tests list |
| s7-l4 | Reports: evidence people can trust | The Jira comment with run link, labels, artifacts |
| s7-l5 | Scale: budgets, concurrency and locks | One ticket per run, 2-hour lock expiry, keepalive, nightly drift |
| s7-l6 | Maintenance: runbook, rotation and drift | docs/runbook.md used live to fix a failing run |

Production standards applied to every lesson (from the course rule books):
finished product first, then build hands-on in sequence; one theory slide
maximum; short instructor lines with pauses; orange-box highlights and arrows
called out as [HIGHLIGHT]/[ZOOM]; prediction questions before results; real
screen recording of the real GitHub/Jira UI; instructor email masked; pauses
during agent waits (record, pause, resume when output lands); intro/outro on
every video; audio checked before delivery; every lesson ends with a learner
task and a named deliverable.

Recording environment: this repo on main, the Jira PP project, and the
Actions tab of carexskills/parimi-qa-factory. Everything on screen is real:
the runs referenced in scripts are the runs listed in docs/promotion.md and
the runbook.
