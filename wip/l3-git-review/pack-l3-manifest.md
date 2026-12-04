# 7.3 "Git Review: Branches, PRs and Gates" - v3.1 gatekeeper pack

## Deliverable
- build/7.3-v3.1.mp4, 42,964,628 B, 244.79 s = intro 14.2 + body 218.40 + outro 12.2
- sha256: ded2cf41fe1cc333970c78fbfbdf9cb0ec30ef76bc92daba21bf24a67a3fa3c3 (see SHA256SUMS.txt)
- Split into 5 parts (~8.6 MB each); reassemble with join.sh.

## Structure
- S1 (preview) + S7 (rules card) reuse verified 7.2 v3.2 take T1b (PR #3 footage, identity relabel clean from frame 0).
- S2: T2-factory factory.yml L61 branch step, L605-620 PR step (L617 gh pr create), Codex extension visible.
- S3: T3b-ci ci.yml (gitleaks 8.30.1 pinned sha256, permissions: read, Factory Bot banner).
- S4: T4c-setup terminal: gitleaks 8.30.1 download + sha256 check + git init.
- S5: T5-codex + T5b-review: prompt paste, codex writes .github/workflows/ci.yml in 27 s with the CORRECT pinned sha256, full file review.
- S6: T6c-plant: plant dummy AWS key, gitleaks scan RED aws-access-token (Factory Bot <bot@example.com> author), git reset --hard, re-scan GREEN 0 leaks.
- S7: T7-rules my-rules.md line 10 selected + rule card "The gate is only real when you use it".
- 23 EDL windows (edl-v1.md), every output freeze <= 7.7 s; narration gaps 1.100 s arithmetic.

## Audio
- Narration N01-N09 (parent TTS, STT-verified), WAVs at -0.8 dB; intro ducked ib -6.0 dB, outro duck -5.3 dB (N09 tails into outro music). No music bed, no limiter.
- Loudness (loudness-measure.txt): integrated -17.0 LUFS, TP -3.1 dBTP; intro/body/outro each -17.0 LUFS (region-separated, within 0.2 LU).
- Silence -35 dB d=2 (silence.txt): ONLY 2 runs: title beat 14.20-18.38 (4.179 s <= 4.3, margin 0.12) and close hold 229.04-232.53 (3.49 s, exempt). Zero runs in the body.

## Video / encoding
- Format start 0.000, stream start 0.021; bt709 tags tv range; 30 fps; body bf=0 -g 60; final video stream has_b_frames=2 comes from the brand intro master (identical to stamped 7.2 v3.2).
- Freeze -80 dB d=3 (freeze.txt): no run > 8 s except close card 222.1-232.1 (10.0 s, exempt). Card holds 5.3-6.0 s; other runs 3.0-5.0 s.
- framemd5 (final, regenerated master lists): intro 426/426 and outro 366/366 frames bit-identical to brand masters.
- blackdetect d=0.5 disclosure (blackdetect.txt): 0.021-0.754 = brand intro fade-in (present in stamped 7.1/7.2); 115.79-137.76 and 155.52-163.02 = dark terminal scenes (white text on black, content not defect; frames 130/150 verified legible).

## Visual QA
- qa-frames.zip: 10 frames from the FINAL mux (16 title card, 40 S2 factory.yml L61, 90 S3 ci.yml, 130 S4 setup, 150 S5 codex working, 180 S6 RED scan, 208 S7 my-rules, 216 rule card, 226 close card) + pb-l3-end.png. No identity leaks: Factory Bot / bot@example.com everywhere; no bare 'parimi' anywhere; /home/sandbox paths only.
- Chrome playback evidence (playback-evidence.mkv): file:// autoplay, final state t=35.94 paused=false (through intro, into S1 PR page).

## Sources
- Script v3.0: wip/l3-git-review/s7-l3-git-review-v3.0-script.md; EDL v1: wip/l3-git-review/edl-v1.md; takes: wip/l3-media/takes-v1/.
- Live facts verified 2026-12-04 against PR #3 (https://github.com/carexskills/parimi-qa-factory/pull/3, public): 55 files, Gitleaks check pass, L61/L605-620.
