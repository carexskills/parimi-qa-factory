# 7.5 "Scale: locking, queueing and the mini factory" - v4.0 gatekeeper pack
sha256(final): cb141a20bcea1f5e10f65fe22fbe612126702318ae4b9b665702592bd6ec4392
Final: 7.5-v4.0.mp4, 313.858s, 9415 video frames, h264 yuv420p 30fps, AAC 192k 48k, see sha256-parts.
Hands-on per Sam 2026-12-03 + Codex-wait steering 2026-12-04: two prompts pasted into Codex in VS Code (lock.mjs, factory-mini.yml), instructor never types file contents. v4.0 replaces v3.1's jump-cut Codex-Working stretches with Sam's stop/resume rule: narrator announces the recording stops (NB over real-time Working), one announced cut, then the resumed view shows the COMPLETE Codex response top to bottom (NA), no scroll, no speed change.
## QA (final file)
- LOUDNESS (ebur128): whole -17.2, intro -17.2, body -17.2, outro -17.2 LUFS (regions within 0.0). TP -2.5 dBTP. No limiter, no music bed.
- SILENCE (-35dB d=2): only title beat 14.20-18.40 (4.2s) and the close-card hold 297.70-301.66 (3.97s) - same pattern as stamped v3.1 / 7.6 v4.0 (3.89s).
- FREEZE (-80dB d=3): no non-card run >8s (longest 6.9s); the 10.0s run at 291.16 is the close card (exempt, as 7.6 v4.0's rule card).
- ENCODING: body -bf 0 -g 60 CFR bt709 tv crf19; masters stream-copied + h264_metadata bt709: framemd5 intro 426/426, outro 366/366 bit-identical vs pack-l5-v31 references. start 0.000, 2 negative-dts packets (same as accepted 7.6 v4.0).
## Codex-wait beats (Sam verbatim: announce stop, resume on response, show complete response top to bottom)
- Beat A (lock.mjs, N04): L5A1 real time prompt-open->paste->submit->Working; Working verified 1:1 (timer frames 17s@take45 -> 77s@take105, Worked 1m 19s). NB ends exactly at the announced cut (abs 114.10); NA over the complete-response view 0.5s after the cut. Response (prompt echo + summary + Worked line) fully visible, pointer sweep, no scroll.
- Beat B (factory-mini.yml, N07): L5B1 same structure, Worked 40s. NB ends at cut (abs 201.03); NA 0.5s after.
- s05 review: fresh editor take L5R1 of the NEW lock.mjs under N05, pointer motion, scroll-through.
- Working-tail segments show early-Working real time (active output) or, where codex is thinking with only the timer ticking, a slow sanctioned zoom (s04b zoompan 1.00->1.12 over 15.6s, per gatekeeper "cut or zoom" guidance). NO speed changes or cuts inside any Codex Working segment.
- NB/NA same parent-TTS files as 7.6 v4.0 (NB 9.80s gain -2.10 dB, NA 7.16s gain -1.60 dB, atrim 0.3). N-lines keep v3.0 gains; delays recomputed for the new cuts.
## Disclosures
- lock.mjs and .github/workflows/factory-mini.yml both written by Codex from the pasted prompts in the lab folder (film-l1/lab/s7-scale). Codex's beat-B note "lock.mjs is currently untracked" is visible in the response - consistent with the lab being a scratch repo; the lesson's repo commit step is a separate segment.
- Beats filmed at workbench zoom -2; the complete exchange fits the panel without scrolling, so the response view is the un-maximized panel (the whole response is on screen at once). Setup takes at zoom 0 - terminal font differs between those segments (same as v3.1).
- Jira token never on screen; env values masked. Live dispatch not filmed (not in narration).
- s10b close card 12.5s (was 13.5s in v3.1) to hold the close silence at 3.97s, matching the stamped close-hold pattern.
- PLAYBACK EVIDENCE: playback-evidence.mp4 (Chrome autoplay of 7.5-v4.0.mp4 through intro into body, no user gesture).
## Files
7.5-v4.0.mp4.part00..04 + join.sh; sha256-final.txt; sha256-parts.txt; ffprobe.txt; framemd5-final.txt (9415); framemd5-master-intro.txt (426); framemd5-master-outro.txt (366); freeze-final.txt; silence-final.txt; qa-frames.zip; narration.zip (N01-N10 + N09b + NB + NA). Build: build-l5-body-v40.sh + audio-filter-l5-v40.txt (film-l1/build, copies to follow in wip/l5-media/); takes: wip/l5-scale/takes-v2/ (L5A1/L5R1/L5B1/L5B2, t3z.sh).
