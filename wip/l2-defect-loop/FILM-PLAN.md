# 7.2 v2 FILM PLAN (narration durations measured: N01 23.6 N02 37.6 N03 36.6 N04 31.3 N05 21.8 N06 30.4 N07 29.8 N08 26.2 N09 26.9 N10 28.1)

Body timeline (body-relative seconds; final = intro 14.2 + body + outro 12.2; abs = +14.2):
- 0-3.5 title card
- 3.5-28.5 PP-10 Jira still (N01 @5.0, ends 28.6)
- 28.5-48.5 planner.md still (N02 @30.0)
- 48.5-68.5 generator.md still (N02 ends 67.6)
- 68.5-107.5 healer.md limits still (N03 @70.0, ends 106.6)
- 107.5-141.5 run #25 still red/skipped (N04 @109.0, ends 140.3)
- 141.5-166.5 run #29 still green (N05 @143.0, ends 164.8)
- 166.5-200.0 T1 take: terminal mkdir s7-loop && cd, git init -b main, mkdir business-rules tests; editor: BR-DEMO-01.md + tests/cancel.spec.ts (N06 @168.0, ends 198.4)
- 200.0-233.0 T2 take: editor .codex/prompts/healer.md typing (files/healer-mini.md content) (N07 @201.5, ends 231.3)
- 233.0-262.0 T3 take: editor guard.sh typing, then terminal: bash guard.sh pages/booking.page.ts -> REJECTED outside; edit spec's BR line + bash guard.sh tests/cancel.spec.ts -> REJECTED BR assertion; git checkout the spec back (N08 @234.5, ends 260.7)
- 262.0-292.0 T4 take: terminal echo "round 3 of 3 - STOP"; editor defect.md (files/defect.md content); cat defect.md (N09 @263.5, ends 290.4)
- 292.0-312.0 rule card (N10 @293.5)
- 312.0-324.5 close card (N10 ends 321.6)
Body = 324.5s; total = 350.9s (5m51s). All narration gaps <=2.1s (gatekeeper rule).

Film rig: VS Code + Xvfb + ffmpeg x11grab (as 7.3). Neutral git author Factory Bot <bot@example.com>. No tokens/emails on screen. env echoes lengths only.
Take files (exact content): wip/l2-defect-loop/files/{BR-DEMO-01.md, tests-cancel.spec.ts, healer-mini.md, guard.sh, defect.md}.
Test guard.sh locally BEFORE filming: outside-tests rejection, BR-diff rejection, clean pass.

Stills still needed:
- PP-10 Jira page (cloud browser, signed-in Jira config; highlight agent-found label + run link)
- planner.md / generator.md / healer.md in editor (film rig VS Code, real repo files, factory/pp-4)
- run #25 / #29 jobs stills: DONE (wip/l2-media/stills/)

Build: per-segment encodes (segs2 pattern, x264 medium crf18 bf0 g60 yuv420p) + concat -c copy; intro/outro stream copies from 7.5/build; audio amix normalize=0 with per-line gains; QA: loudness -17.0 sections, silencedetect, blackdetect, QA frames; pack per convention.
