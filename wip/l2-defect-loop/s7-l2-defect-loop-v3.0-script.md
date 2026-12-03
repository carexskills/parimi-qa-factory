# 7.2 The defect loop: planner, healer, guard - v3.0 hands-on script
Same story and beats as v2.0, filmed per the 2026-12-03 hands-on rule: title card, short LIVE preview, then every step built live. Students paste prompts only (wip/l2-defect-loop/prompts/). The instructor never types file contents. The mini-kit stays fictional and self-contained (v2.0 design, kept verbatim); its red state is narrated, the run checks are the live guard rejections and the defect file. The REAL red suite is the PP-10 evidence in the preview.

## Narration (for TTS)

N01 (over live preview): No human wrote this bug. A planner wrote the test, a healer tried to fix it, hit its limits, stopped - and the failure became this Jira defect, linked to the failing run. In this lesson you build that loop yourself, prompt by prompt.

N02 (setup): New empty folder. Same setup as lesson one: git, npm, Playwright. Then five prompts build the whole loop.

N03 (cycle A - planner): First prompt: the planner. One business rule, and one Playwright test that covers it - red on purpose, because our demo app does not follow the rule yet.

N04 (cycle A review): Two files. The rule in business-rules, the test in tests, with the rule's ID in the test name. That link is what keeps the loop honest.

N05 (cycle B - healer): Second prompt: the healer. Its job is to make a red suite green again. But it works under hard limits.

N06 (cycle B review): Tests folder only. Never change an expected value or an assertion that names a business rule. No sleeps, no weak locators, never skip a test. And if the failure persists: stop, and report it as found.

N07 (cycle C - guard): Third prompt: the guard. A tiny script that enforces those limits mechanically. A bad heal is rejected, not reviewed.

N08 (guard proof, live): Watch. We ask for the forbidden change - reword the expectation so the red test would pass - and the guard rejects it. Then we hand the file back, untouched.

N09 (defect path): Three rounds, still red, cap reached. Last prompt: the loop stops healing and writes the defect instead. Rule, expected, actual, evidence. This exact shape became the Jira bug from the start of this lesson.

N10 (close): Rule, red test, healer under limits, guard that says no, defect that writes itself. The loop does not need you to be perfect. It needs to catch you when you are not. Next lesson, we wire this loop into GitHub Actions, so every push is judged the same way.

## Screen plan (segments; durations are targets, final after takes)

S0 title card 3.5s (card template, title: "7.2 The defect loop: planner, healer, guard")
S1 PREVIEW ~55s, N01:
   - Jira PP-10 live, signed in (local rig, vault login "Atlassian Jira (Skills In Action)"), wiggle/hover tour of the bug card: title, labels agent-found, linked run URL. ~25s
   - GitHub run 46618077052 (red #25) scroll: failing job, uat + prod-sim SKIPPED ~15s
   - GitHub run 46628160586 (green #29) scroll ~15s
S2 SETUP ~30s, N02: terminal: mkdir s7-loop && cd, git init -b main, npm init -y, npm i -D @playwright/test, npx playwright install chromium (cache-warm). Typed live, ramped.
S3 CYCLE A ~70s, N03+N04: PROMPT-A in editor (scroll) -> copy -> paste into codex TUI -> working (ramped) -> files written -> review scroll BR-DEMO-01.md and tests/cancel.spec.ts.
S4 CYCLE B ~55s, N05+N06: PROMPT-B -> codex writes .codex/prompts/healer.md -> review scroll (hard limits lines in view).
S5 CYCLE C + GUARD PROOF ~75s, N07+N08: PROMPT-C -> codex writes guard.sh -> terminal: bash guard.sh pages/booking.page.ts (REJECTED: outside tests folder) -> PROMPT-D -> codex edits the expectation -> bash guard.sh tests/cancel.spec.ts (REJECTED: touches assertion/BR line) -> git checkout -- tests/cancel.spec.ts.
S6 DEFECT ~45s, N09: PROMPT-E -> codex writes defect.md -> cat defect.md.
S7 close card 27.5s, N10 over card + tail.
