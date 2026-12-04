# 7.6 "Maintenance: runbook, rotation and drift" - v3.1 gatekeeper pack
sha256(final): 47f7472df3d15e0f3c6b5a870a01da63961bdd4ddd46002d3eeb543904c8154a
Final: 7.6-v3.1.mp4, 210.121s, 6303 video frames, h264 yuv420p 30fps CFR, AAC 192k 48k, see sha256-parts.
Hands-on per Sam 2026-12-03: short live preview first (preflight, right cloud id 200 vs wrong id 404), three prompts pasted into Codex in VS Code (preflight.sh, RUNBOOK.md, drift.yml), instructor never types file contents.
## QA (final file)
- LOUDNESS (loudnorm): whole -17.08, intro -16.98, body -17.09, outro -17.01 LUFS (regions within 0.11). TP -3.31 dBTP. No limiter, no music bed.
- SILENCE (-35dB d=2): only title beat 14.20-18.40 (4.2s) and the close-card hold 194.04-197.93 (3.89s, <=4.3). v3.1 fix: close card cut from 10s to 3.5s, rule card 20s.
- FREEZE (-80dB d=3): worst outside cards 6.4s (166.7-173.1); only long run is the rule card 176.4-194.4 (exempt).
- ENCODING: body -bf 0 -g 60 CFR bt709 tv crf19; masters stream-copied + h264_metadata bt709: framemd5 intro 426/426, outro 366/366 match. start 0.000, 2 negative-dts packets.
## Disclosures
- preflight.sh, RUNBOOK.md, drift.yml were all written by Codex from the pasted prompts (files verified). OPENAI_API_KEY is not set on the filming box, so the models line prints "models: skipped"; narration does not claim a model list.
- On-camera contrast is gateway 200 with the right cloud id vs 404 with a wrong cloud id (a classic filming token also returns 200 on the site URL, so the scoped-token 404 is taught from the doc, not re-enacted).
- Typing and selection in T1, T4 and the RUNBOOK row-three selection are slowed (0.5x-0.65x) to avoid static runs. Codex Working stretches are jump-cut/2x in S4 and S8.
- Preview and the "Run it" beat reuse the same T4b take. N09 plays over the rule card; close card is a 3.5s silent hold.
- Jira token never on screen; env values masked. Live drift.yml dispatch not filmed (not in narration).
- PLAYBACK EVIDENCE: playback-evidence.mp4 (45s Chrome autoplay of 7.6-v3.1.mp4 through intro into body, no user gesture).
## Files
7.6-v3.1.mp4.part00..04 + join.sh; sha256-final.txt; sha256-parts.txt; ffprobe.txt; framemd5-final.txt (6528), framemd5-master-intro.txt (426), framemd5-master-outro.txt (366); freeze-final.txt; qa-frames.zip; narration.zip; playback-evidence.mp4. Build: wip/l6-media/build-v30/.
