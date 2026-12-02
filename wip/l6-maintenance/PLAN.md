# 7.6 v2.0 PLAN - Maintenance: runbook, rotation and drift (empty-folder rework)
Grounded 2026-12-02 @aecacd1. Current script (74 lines) is a live walk of docs; v2.0 must build the maintenance kit from an empty folder.

## Learner builds on camera (proposed order)
1. Empty folder (continue the qa-ladder repo? NO - fresh folder per lesson convention; but runbook documents the factory... DECISION: build the runbook as a fresh docs/ set in a new folder, since learner's own factory from 7.5 already exists - check continuity convention used in 7.5 v2.0)
2. docs/runbook.md (110 lines real) - symptom->fix table structure; write core sections: Jira 404 gateway fix, token rotation, model probe, env reset
3. The live repair: reproduce 'issue does not exist' (curl site URL with scoped token -> 404; gateway api.atlassian.com/ex/jira -> JSON) - needs Jira token (expires Dec 9 - film BEFORE then or rotate)
4. docs/jira-api-tokens.md rotation section (expires 2027-11-29) + gh secret set flow
5. docs/codex-in-ci.md /models probe (needs an OpenAI key - ALL 3 ACCOUNTS DRY. Use a redacted/demo key or skip live probe? Probe with dry account returns 401, not model list. DECISION NEEDED: film probe against docs text only, or ask parent about a funded key by film time)
6. scripts/env.sh reset walk (down/rebuild/seed/smoke ~1 min) - needs docker locally
7. .github/workflows/nightly-drift.yml (65 lines) - write on camera, explain drift detection
8. Finale: full repo tree recap + capstone learner task (repair-<symptom>-<yourname>.md)

## Dependencies / risks
- Jira filming token expires Dec 9 - 7.6 filming must happen before, or rotate early
- OpenAI /models probe: all accounts DRY - flag to parent early
- Docker in workspace box for local env reset demo - CHECK availability
