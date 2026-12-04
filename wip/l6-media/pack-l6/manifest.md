# 7.6 "Maintenance: runbook, rotation and drift" - v3.0 gatekeeper pack
sha256(final): 9ff5e9aad6e397964bdf877c0a9db7049b5fdaff33f6f16f5c122e5a5ceddacf
Final: 7.6-v3.0.mp4, 217.621s, 6528 video frames, h264 yuv420p 30fps CFR, AAC 192k 48k, 39,171,868 bytes.
Hands-on per Sam 2026-12-03: short live preview first (preflight, right cloud id 200 vs wrong id 404), three prompts pasted into Codex in VS Code (preflight.sh, RUNBOOK.md, drift.yml), instructor never types file contents.
## QA (final file)
- LOUDNESS (loudnorm): whole -17.08, intro -16.98, body -17.09, outro -17.00 LUFS (regions within 0.11). TP -3.31 dBTP. No limiter, no music bed.
- SILENCE (-35dB d=2): only title beat 14.20-18.40 (4.2s) and the silent close-card hold 194.04-205.43.
- FREEZE (-80dB d=3): worst outside cards 6.4s (166.7-173.1); long runs 176.4-194.4 (rule card) and 197.4-205.4 (close card) exempt.
- ENCODING: body -bf 0 -g 60 CFR bt709 tv crf19; masters stream-copied + h264_metadata bt709: framemd5 intro 426/426, outro 366/366 match. start 0.000, 2 negative-dts packets.
## Disclosures
- preflight.sh, RUNBOOK.md, drift.yml were all written by Codex from the pasted prompts (files verified). OPENAI_API_KEY is not set on the filming box, so the models line prints "models: skipped"; narration does not claim a model list.
- On-camera contrast is gateway 200 with the right cloud id vs 404 with a wrong cloud id (a classic filming token also returns 200 on the site URL, so the scoped-token 404 is taught from the doc, not re-enacted).
- Typing and selection in T1, T4 and the RUNBOOK row-three selection are slowed (0.5x-0.65x) to avoid static runs. Codex Working stretches are jump-cut/2x in S4 and S8.
- Preview and the "Run it" beat reuse the same T4b take. N09 plays over the rule card; the close card is a silent hold.
- Jira token never on screen; env values masked. Live drift.yml dispatch not filmed (not in narration).
- PLAYBACK EVIDENCE: playback-evidence.mp4 (45s Chrome autoplay of 7.6-v3.0.mp4 through intro into body, no user gesture).
## Files
7.6-v3.0.mp4.part00..04 + join.sh; sha256-final.txt; sha256-parts.txt; ffprobe.txt; framemd5-final.txt (6528), framemd5-master-intro.txt (426), framemd5-master-outro.txt (366); freeze-final.txt; qa-frames.zip; narration.zip; playback-evidence.mp4. Build: wip/l6-media/build-v30/.
