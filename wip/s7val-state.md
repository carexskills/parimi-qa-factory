# S7 v3.0 rebuild - working state log
(recreated 2026-12-03 17:40 CET after platform box migration wiped ~/qa; prior history in agent transcript)

## Ground rules (Sam, via parent)
- Continue until complete; routine decisions ourselves; no work pushed on Sam; production grade; no invented scope; existing formats unchanged.
- Credentials never in messages/on screen; Sam's email/identity and infra addresses masked in footage; on-camera git identity = Factory Bot <bot@example.com>.
- Sam 2026-11-30: everything built by Codex from pasted prompts; instructor never types file contents; minimal slides (title + close); short LIVE preview first.
- Udemy changes ONLY after Sam confirms that specific replacement. Upload ONLY after parent's verbatim STAMPED PASS with sha256.

## Current lesson: 7.1 v3.0 (CI/CD stage ladder)
- Draft approved by parent 16:49: wip/l1-cicd/s7-l1-v3.0-draft.md (s7-wip). 4 prompts (A environments, B env.sh, C specs+config, D promote.yml) + N01-N11 narration + film plan.
- Decisions: demo repo carexskills/s7-ladder-demo; halt proof = buggy digest if pullable else bogus tag; Codex allowance check before filming (done 17:39: NOT exhausted).
- Narration N01-N11 received (Sadaltager, durations 17.8-61.6s, total 6.0min), pushed wip/l1-cicd/narration/. STT-verified: N01 (parent), N11 (me). N02-N10 transcript spot-check pending (transcription daemon was down 16:50-17:10).
- Prompts extracted verbatim: wip/l1-cicd/prompts/prompt-{a,b,c,d}.txt.
- Codex CLI 0.173.0 at ~/qa/tools/codex, CODEX_HOME=~/qa/codex-home, logged in via ChatGPT (reachparimi Plus) 17:38.
- Playwright kit: ~/qa/film-l1/qa-ladder (@playwright/test + chromium-headless-shell 1255).

## Environment notes (post-migration box)
- Box has ffmpeg, Xvfb, VS Code, xdotool, scrot, google-chrome, gh. No sudo.
- ~/qa and /downloads do NOT survive box replacement: push everything to s7-wip immediately.
- Git push: credential.helper /home/sandbox/qa/bin/gh-cred.sh (PAT via vault write-file).

## TODO
1. Bring up Xvfb :99 + VS Code rig.
2. Create carexskills/s7-ladder-demo (public, Factory Bot identity) + throwaway repo secrets (JWT_SECRET, PARIMIPRACTICE_TOTP_SECRET).
3. Re-validate Prompt C specs vs live site.
4. ghcr pull test for halt-proof digest -> decides S9 variant.
5. Film S0-S10 per film plan; build; QA gates; gatekeeper pack; await STAMPED PASS.
6. Then 7.2 v3.0 ... 7.6 v3.0 (7.6 MUST film by Dec 7; Jira token re-pull from vault then). MP7 Walkthrough last (OpenAI credits $0).
