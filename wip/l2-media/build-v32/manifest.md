# 7.2 "The Defect Loop: Planner, Healer, Guard" — v3.2 gatekeeper pack
sha256(final): ce49eb0347415cc0b863cbeef9cd13a1dc85c1d8848fa3d35d2c2683631f9f45
Final: 7.2-v3.2.mp4, 212.696s, 39,880,010 bytes, 6378 video frames, h264 High yuv420p 30fps CFR, AAC 192k 48k.
Supersedes v3.1 (sha 4c4385bc...). Video changes vs v3.1: close card 18s -> 10s (body 194.3s -> 186.3s). Audio: full re-time + 5 new short narration lines; all other WAVs reused unchanged.

## Gatekeeper v3.1 findings -> v3.2 fixes
1. SILENCE (-35dB, d=2): v3.1 had 10 dead-air runs (3-6s) during Codex processing + title beat 5.77s. v3.2: full narration re-time (all inter-line gaps 0.95-1.1s arithmetic, ~1.8s measured) + 5 new short lines over the processing stretches (F0 red->green preview beat, F1 planner-write beat, F2 guard-review beat, F3 forbidden-edit beat, F4 close-card beat that tails INTO the outro music). Result: silencedetect -35dB d=2 = ZERO runs outside the title beat; title beat 4.07s (<=4.3). No music bed.
2. LOUDNESS: was -17.5 integrated, intro/body/outro -17.7/-17.5/-17.0. v3.2: narration, intro bed and outro bed gained on separate branches (no shared trim, no limiter). Result: integrated -17.0 LUFS; intro -17.0 / body -17.0 / outro -17.0 (spread 0.0 LU). True peak -3.0 dBTP.
3. CONTENT: "five prompts" confirmed - all five are narrated: A planner (N03), B healer (N05), C guard (N07), D forbidden edit (N08), E defect (N09). No wording change made.

## QA (all on the final file)
- ENCODING: body re-encoded -bf 0, -g 60, -r 30 CFR, bt709 full tags, tv range. Masters stream-copied BIT-IDENTICAL + h264_metadata bt709: framemd5 intro 426/426 match, outro 366/366 match. Master-internal B-frames per accepted exception.
- TIMESTAMPS: format start_time 0.000000 (video stream start 0.021s; stamped 7.1: 0.043s). Residual: exactly 2 negative-dts packets (ruling accepted 1-2).
- FREEZE: freezedetect n=-80dB d=3: 0 runs >8s outside cards (worst 6.7s at the prompt-A/Codex seam); close card 8.0s exempt.
- BLACK: none. PLAYBACK: Chrome autoplay through intro into body, t=35.94s unpaused, tab audio indicator (playback-evidence.mp4).
- Narration: 15 WAVs (N01-N10 reused, F0-F4 new) in narration.zip; delays/gains in wip/l2-media/build-v32/audio-filter-l2-v32.txt on s7-wip.

## Carried-forward disclosures from v3.1 (unchanged)
- Jira "Unsaved changes" tag: server-side draft cannot stay cleared; the segment was re-recorded clean with presentation-only text-node blanking during filming (no ticket data, no DOM removal, no visual glitch). PP-10 "Updated" timestamp is current due to the parent-approved save-identical (content verified byte-identical via API before/after).
- Edit tightened vs v3.0 (body 364.6s -> 186.3s) per the no-bed silence ruling.

## Files
- 7.2-v3.2.mp4.part00..04 + join.sh; sha256-final.txt; sha256-parts.txt; ffprobe.txt
- framemd5-final.txt (video-only, 6378), framemd5-master-intro.txt (426), framemd5-master-outro.txt (366)
- freeze-final.txt; qa-frames.zip (6 spot frames); playback-evidence.mp4; narration.zip (15 WAVs)
