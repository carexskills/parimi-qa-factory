# 7.4 "The Writeback Step: Comments and Labels" — v3.0 gatekeeper pack
sha256(final): 9b9302a75fd57e81af7b0315fb7ef3c7923b2d9fcf4f56f292fa0c9d27da2716
Final: 7.4-v3.0.mp4, 265.059s, 45,980,289 bytes, 7951 video frames, h264 High yuv420p 30fps CFR, AAC 192k 48k.
Hands-on rebuild per Sam 2026-12-03: short live preview first, every step built live by Codex from pasted prompts, instructor never types file contents.

## QA (all on the final file)
- SILENCE (-35dB, d=2): ZERO runs outside the title beat. Title beat 4.2s measured (<=4.3). No music bed under body. Inter-line gaps 0.99-1.31s arithmetic. N01/N02 leading silence trimmed 0.4/0.3s in the mix to hold the beat and gap.
- LOUDNESS: integrated -17.0 LUFS; intro -16.9 / body -17.0 / outro -16.9 (spread 0.1 LU). Region-separated gains, no limiter. True peak -2.6 dBTP (<= -2.4). N07 (raw -18.0 LUFS, peakiest line) gained -0.5dB to hold TP.
- ENCODING: body re-encoded -bf 0, -g 60, -r 30 CFR, bt709 full tags, tv range, crf19. Masters stream-copied BIT-IDENTICAL + h264_metadata bt709: framemd5 intro 426/426 match, outro 366/366 match.
- TIMESTAMPS: format start_time 0.000000. Residual: exactly 2 negative-dts packets (same as stamped 7.2).
- FREEZE: freezedetect n=-80dB d=3: no run >8s outside cards (worst 7.37s during a Codex working stretch at t=84.8-92.1). Card freezes exempt (rule card 6.0s, close card 10.0s).
- PLAYBACK: Chrome autoplay through intro into body, tab audio indicator visible (playback-evidence.mp4, 45s).
- Narration: 10 WAVs (N01-N10) in narration.zip; delays/gains in wip/l4-media/build-v30/audio-filter-l4-v30.txt on s7-wip.

## Structure (body 238.637s, 7159 frames)
S0 title card 4.2s; S1 preview PP-8 live (N01); S2-S3 env setup, masked exports (N02-N03); S4 PROMPT-A paste + Codex builds writeback.mjs (N04); S5 review tours (N05); S6 run comment -> receipt id 10062 (N06); S7 run label (N07, +4.2s end freeze); S8a PROMPT-B paste (N08); S8b factory.yml report job + writeback calls (N08 cont.); S9 run summary artifacts (N09); S10a rule card / S10b close card (N10). EDL: wip/l4-media/edl-v30.md.

## Disclosures
- PP-8 "Updated" timestamp bumped Dec 4 (draft-tag fix on the preview ticket, byte-identical save; same approved pattern as 7.2 PP-10).
- PP-15 (fresh lesson ticket): one banner-marred comment (id 10061) deleted via API before re-filming; final comment id 10062 with label report-checked. Label --add is idempotent; the label was re-applied during the T7 re-film.
- T7 label take has a 4.2s end freeze (<=8s, allowed); T9b artifacts take has a 1.0s end freeze (take tail was black after 33.5s).
- Codex CLI writes all project files from the two pasted prompts; nothing typed by the instructor.

## Files
- 7.4-v3.0.mp4.part00..04 + join.sh; sha256-final.txt; sha256-parts.txt; ffprobe.txt
- framemd5-final.txt (video-only, 7951), framemd5-master-intro.txt (426), framemd5-master-outro.txt (366)
- freeze-final.txt; qa-frames.zip (6 spot frames); playback-evidence.mp4; narration.zip (10 WAVs)
