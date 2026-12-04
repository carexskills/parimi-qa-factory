# s7-l6 — Maintenance: runbook, rotation and drift (v3.0, hands-on rebuild)

v3.0 rules (Sam 2026-12-03 16:44): short LIVE preview first; every step built live;
students only paste prompts; minimal slides; instructor never types file contents.
Same pattern as 7.4 / 7.5 v3.0. Scope per v2.0 plan: runbook, token rotation (dated),
model probe, drift job with manual backup trigger. env.sh reset stays reference-only.

## Slides (cards only)
- Title card: "Section 7 · Lecture 7.6 — Maintenance: runbook, rotation and drift" (SIA navy/gold).
- Rule card: "A factory only its builder can repair is not production."
- Close card: "YOUR TURN — Break one thing safely. Fix it using only your runbook."

## Narration (N01–N09)
N01 (live preview: preflight with right vs wrong cloud id, gateway 200 vs 404): Watch one command check the factory's connection to Jira. Through the right door, the gateway: two hundred, all good. Through a wrong door: not found. Same account, same token. When a factory stops working, knowing which door is the entire repair. This lesson builds the maintenance layer: a preflight check, a runbook, and a nightly job. Codex writes every file. You paste three prompts.
N02 (setup terminal): Start with nothing. Make a folder, s7-maintenance, and step into it. Check Node is not even needed here: bash, curl and jq are enough. Maintenance tools must be boring.
N03 (env names, masked): The check needs four values from the environment: the site, the cloud id, the account and the token. Names visible, values never on screen.
N04 (Prompt A, codex working, review): First file: preflight.sh. The prompt asks for three checks: the Jira site door, the Jira gateway door, and the model list for your OpenAI key. Each prints one labeled line, nothing secret. Fail only when the gateway is not 200.
N05 (run preflight, read it): Run it. Site, gateway, models. When every ticket answers "issue does not exist", this is the command that tells you which door is wrong: scoped tokens only work through the gateway.
N06 (Prompt B, RUNBOOK.md): Second file: the runbook. Three rows, symptom, cause, fix. Each fix ends with this very check. A runbook row is written the day the repair happens, in the same sitting. That is the whole discipline.
N07 (the dated chore): Look at row three. The token has an expiry date you know. Rotation is a dated chore, not a mystery: new token, set the secret, delete the old one, run preflight.
N08 (Prompt C, drift.yml, review): Third file: the job that looks when nobody is looking. A nightly schedule and a manual trigger. Remember that GitHub's scheduler is best-effort: one night it simply never ran this factory's nightly. The manual trigger is the backup you can fire from outside. The job runs preflight, and a failure fails the job, loudly.
N09 (rule card + close): A factory that only its builder can repair is not production. You now hold the whole machine: intake, agents, gates, reports, bounds, and a manual. Your turn: break one thing safely, and fix it using only your runbook.

## Learner task
Build the kit with the three prompts. Then break one thing safely (set JIRA_CLOUD_ID to a wrong value; revoke nothing), run preflight, and fix it using ONLY your runbook. Deliverable: repair-<symptom>-<yourname>.md (symptom, runbook row used, before/after output).

## Shot list
T1 setup 15s; T2 env names 15s; T3 codex session: PROMPT-A, review, PROMPT-B, PROMPT-C (one session); T4 run preflight (site vs gateway) ~25s, doubles as N01 preview; T5 dispatch drift job once, show green ~40s; T6 optional: runbook rendered. Cards: title/rule/close exist in wip/l6-media/cards.

## Filming-time decisions
- Site URL with a classic filming token returns 200 as well; the 404 contrast cannot be re-enacted with a classic token. To show the contrast honestly, film the site-door check with an unscoped wrong path or state in N05 that the scoped-token case is documented; DECISION: use the real gateway 200 and a wrong cloud id (404) as the contrast, which is true and safe. Adjust N01 wording accordingly in TTS ("one door answers, a wrong door says not found").
- OPENAI_API_KEY: if no valid key at filming, models line prints "skipped" and N04/N05 say so; do not claim a model list on screen.
- Jira filming token expires Dec 9: film before.
