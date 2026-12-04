# 7.5 v3.0 EDL DRAFT (body timeline; +14.200 for absolute; intro 14.200, outro 12.200 like 7.4)
WAV durations (ffprobe): N01 26.96 N02 14.36 N03 13.28 N04 28.52 N05 23.04 N06 20.44 N07 22.96 N08 43.76 N09 7.28 N09b 13.56 N10 20.64.
Gaps 1.000 arithmetic; title beat 4.200; N09 -> 5.0s silent predict hold -> N09b. WAVs carry ~0.3s leading silence: atrim in the mix (7.4: N01 0.4, N02 0.3).
Body starts (N start): N01 4.20, N02 32.16, N03 47.52, N04 61.80, N05 91.32, N06 115.36, N07 136.80, N08 160.76, N09 205.52, N09b 217.80, N10 232.36 (ends 253.00); body end ~253.5.
Segments (video, body time):
- S0 title.png 0-4.2
- S1 T5-queue 4.2-32.16 (27.96s) take window 5.7-33.7 (dispatches then Actions page: run #1 In progress, #2 Pending, Factory Bot)
- S2 T1-setup 32.16-47.52 (15.36s) take 0-11.0 + clone-freeze tail 4.4s
- S3 T2-env 47.52-61.80 (14.28s) take 0-14.28
- S4 T3 61.80-91.32 (29.52s) take ~24-53.5 (PROMPT-A text pasted at ~24-30 -> Working)
- S5 T3 91.32-115.36 (24.04s) take ~120-144 (completion summary, then lock.mjs opened in editor; PIN scroll beat)
- S6 T4-lock 115.36-136.80 (21.44s) take 2.0-23.44 (lock, refused, Chrome refresh agent-running)
- S7 T3 136.80-160.76 (23.96s) take ~150-174 (PROMPT-B paste -> Working -> completion ~180). TRIM: GitHub-auth popup visible from ~192 on; never use >190.
- S8 160.76-205.52 (44.76s): T6-grep 0-25.5 (four greps) + T7-quota ~2-20.2 (failed-loud run page) ; PIN exact cut vs N08 words (four greps ~26s, money part ~17s)
- S9 205.52-232.36 (26.84s): T7b-log 0-24.77 (+2.1 clone tail) for predict beat; 5.0s hold covers N09->N09b pause
- S10a rule.png 232.36-~240, S10b close.png ~240-253.5
## T3 internal map (contact sheet, 12s steps, rough): 0-24 codex TUI idle; ~24-30 PROMPT-A pasted; 30-108 Working (lock.mjs); ~120 completion "Created lock.mjs ... verified"; ~132-144 lock.mjs opens in editor; 144-170 editor visible while PROMPT-B pasted and Working; ~180 factory-mini.yml created; >=192 GitHub auth popup bottom-right (trim).
## Build template: wip/l4-media/build-v30/*, brand masters wip/brand/, pack template wip/l2-media/pack-l2/manifest.md.

## PINNED v3.0 build (build-v30/build-l5-body30.sh), frames @30 (cumulative boundaries 126,965,1426,1854,2740,3461,4104,4823,6166,6971 +240 rule +405 close = 7616 ~253.87s)
- S1 T5-queue ss5.7 839f | S2 T1 ss0 461f (330f take + clone tail) | S3 T2 ss0 428f
- S4 T3 ss3.0 886f (idle TUI -> PROMPT-A pasted ~7s -> Working) | S5 T3 ss120.2 721f (completion ~122, lock.mjs opens ~134, editor review; ends 144.2 BEFORE PROMPT-B paste at 144.8)
- S6 T4 ss2.0 643f | S7 T3 ss144.6 719f (PROMPT-B paste 144.8 -> Working; never past ~190, auth popup)
- S8a T6 ss1.0 900f (four greps; LOCK_MS visible ~28) + S8b T7b ss8.0 443f (quota line appears ~17-20 of take) | S9 T7-quota ss6.0 805f (PROVISIONAL)
- FREEZE RISK: T7b/T7 pages are static; gatekeeper freeze rule (n=-80dB d=3, no run >8s outside cards) must be measured; adjust cuts (shorter windows, tpad not allowed to extend >8s).
