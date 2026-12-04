# 7.6 v3.0 EDL plan (not built yet)
Takes (raw dur): T1-setup 21.8, T2-env 15.3, T3A 60.5, T3B 59.6, T3C 64.6, T4-run 22.3 (late VS Code extension popup in last ~3s, avoid), all in ~/qa/film-l1/l6 + repo takes-v3.
Build pattern: copy wip/l5-scale/build-v30/build-l5-body31.sh (seg cut/card helpers), audio-filter-l5-v30.txt, final-cmd-l5v31.sh, final-inputs (files live in ~/qa/film-l1/build; also in repo wip/l5-media/build-v30). Absolute time = body time + 14.2 (intro 426f); title card 126f (4.2s) so N01 starts at 18.4.
Proposed mapping (narration trimmed 0.3-0.4s lead):
- S0 title 126f; S1 N01 (30.3s): T4-run 1.5-19.5 then T3A 0-12 (empty explorer, codex idle) ; S2 N02 T1-setup; S3 N03 T2-env (+ tpad if short);
- S4 N04 (20.7s): T3A prompt open/select/paste/Working, jump cuts so no static run >8s (Codex Working was only 24s; T3A 21-40 frozen);
- S5 N05: T4-run (right id, then wrong id) - OR reuse T4 here and use a different N01 preview (decision at build: N01 uses T4 portion 1.5-19.5, N05 uses T3A review of preflight.sh 48-60 plus T4 repeat)
- S6 N06: T3B (prompt paste + RUNBOOK.md open); S7 N07: T3B RUNBOOK.md row three highlight (edit: slow 1.2x)
- S8 N08 (26.5s): T3C paste + drift.yml review; S9 N09: rule card + close card (hold allowed).
Gatekeeper v3.2 checks as in state log: silence -35dB d=2 none outside title/close; freeze -80dB d=3 <=8s; -17 LUFS regions within 0.2; TP<=-2.4; body -bf 0 -g 60; masters copy.
