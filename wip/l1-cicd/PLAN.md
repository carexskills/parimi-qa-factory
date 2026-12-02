# 7.1 v2.0 PLAN - "build from an empty folder" rework (grounded 2026-12-02)

Sam's direction: every Section 7 lesson = build from an empty folder, every command/file/click shown and explained in order. Current s7-l1 script shows a finished run and explains - must be rebuilt like 7.5 v2.0.

## What the learner builds on camera (empty folder -> working ladder)
Grounded in repo @f8bb841 (factory/pp-4):
1. Folder + npm init + playwright install (fast, can speed-ramp)
2. environments/compose.yml (23 lines - APP_IMAGE, ports, healthcheck, named volume)
3. environments/preview.env (+ int/uat/prod-sim.env - show one, copy-edit the rest on camera)
4. environments/secrets.example.env (JWT_SECRET, PARIMIPRACTICE_TOTP_SECRET - never real values on screen)
5. scripts/env.sh (up/down/reset/status, env-file + secrets-file merge, health wait loop)
6. One @smoke test + one @readonly test (smallest real specs from tests/booking as models)
7. .github/workflows/promote.yml (209 lines) in four moves: resolve job (digest pin) -> preview job (the four moves: checkout QA_REF, write secrets, APP_IMAGE=digest env.sh up, stage tests, always-down) -> copy to int/uat/prod-sim with needs-chain halt + uat full suite + prod-sim @readonly -> summary job (promotion record table)
8. Dispatch live, narrate the ladder, pauses at preview deploy (~2min) and uat full suite (~3min), resume on green
9. Halt proof: reference failed run 46314861959 (preview red, int/uat/prod-sim skipped) - reuse as still/log footage (like 7.2 reuses runs)
10. Close: learner task (dispatch with qa_ref=<ticket branch>, capture summary png) + next lesson

## Reference material (exists, unchanged format)
- docs/promotion.md (the rule: build once, deploy by digest; tag vs digest) - Resource PDF
- Green reference run: 46315811739. Failed halt run: 46314861959.
- release.yml (116 lines) - mentioned, not built in 7.1 (it watches the app repo; building it belongs to the app-pipeline story, check 7.6 scope before including)

## Filming notes
- GitHub Actions pages: logged-out where public footage shows; dispatch needs the course account (instructor flow, same as 7.4/7.5)
- Mask: Jira email header, GitHub avatar menu (from original script)
- Secrets: only masked/length echoes, never values (standing rule)
- Real dispatch on carexskills/parimi-qa-factory needs APP_IMAGE digest of a released image - use the current released course image digest at film time (resolve via ghcr, no guessing)

## Open decisions for parent (not blockers for script draft)
- Reuse failed run 46314861959 footage vs re-film a fresh halt (reuse matches 7.2 precedent; original script planned reuse too)
- release.yml in-scope for 7.1 empty-folder build or stays reference-only
