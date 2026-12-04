# 7.5 "Scale: budgets, concurrency and locks" - v3.1 gatekeeper pack
sha256(final): 7f1c85eb4983f16e634f325c3f1e795be09ae41b3e12256a495eddc1a4635a6a
Final: 7.5-v3.1.mp4, 280.293s, see sha256-parts (49,917,884 bytes total), 8408 video frames, h264 yuv420p 30fps CFR, AAC 192k 48k.
Hands-on rebuild per Sam 2026-12-03: short live preview first (two dispatches, one running, one queued), every step built live by Codex from two pasted prompts, instructor never types file contents.

## QA (all on the final file)
- SILENCE (-35dB, d=2): only the title beat (4.20s, 14.20-18.40, <=4.3) and the predict hold (5.59s, 226.65-232.24). N01/N02 leading silence trimmed 0.4/0.3s. N03 and N05 start 0.2s earlier than arithmetic so no gap reaches 2s.
- LOUDNESS (loudnorm measure): whole -16.99, intro -16.98, body -16.99, outro -17.00 LUFS. True peak -2.49 dBTP (<= -2.4). No limiter, no music bed under body. Region-separated gains (outro bed -5.26 dB).
- ENCODING: body -bf 0 -g 60 -r 30 CFR bt709 tv crf19. Masters stream-copied bit-identical + h264_metadata bt709: framemd5 intro 426/426, outro 366/366 match.
- TIMESTAMPS: format start 0.000000; exactly 2 negative-dts packets.
- FREEZE (n=-80dB d=3): worst outside cards 6.9s (t=38.8-45.7); the 11.5s run at 256.6-268.1 is inside the close card (exempt).
- PLAYBACK EVIDENCE: playback-evidence.mp4 (45s, Chrome autoplay of 7.5-v3.1.mp4 through intro into body, no user gesture).
- Narration: 11 WAVs (N01-N10, N09 split N09/N09b with 5.0s predict hold) in narration.zip; gains/delays in wip/l5-media/build-v30/audio-filter-l5-v30.txt.

## Structure (body 253.871s, 7616 frames)
S0 title card 4.2s; S1 live preview, two dispatches, Actions list shows one In progress + one Pending (N01); S2-S3 mkdir/node check, masked exports (N02-N03); S4 PROMPT-A paste + Codex builds lock.mjs (N04); S5 review lock.mjs (N05); S6 lock receipt, refused receipt, Jira refresh shows agent-running (N06); S7 PROMPT-B paste + Codex builds factory-mini.yml (N07); S8 four greps on the real factory + quota failure log (N08); S9 predict beat on the failed quota run page (N09/N09b); S10 rule card + close card (N10). EDL: wip/l5-scale/edl-v30.md.

## Disclosures
- Jump cuts inside the two Codex Working stretches (S4 three pieces, S7 two pieces) to avoid static runs >8s; the Working counter jumps at those cuts.
- S9 (predict beat) now uses a dedicated crash take (T9-crash): factory-mini run #3 force-cancelled mid-run, run page shows cancelled, terminal check shows the ticket still locked, Jira PP-16 still wearing agent-running. Picture matches the N09 question. Pieces s09a/b/c = 231/348/226 frames. Only change vs v3.0.
- Real artifacts: lock.mjs + factory-mini.yml committed to carexskills/parimi-qa-factory main (be4e35b, Factory Bot); repo secret JIRA_API_TOKEN added; two real dispatches ran (run #1 success, #2 cancelled) against lesson ticket PP-16, left clean (no labels).
- T3 Codex session take footer shows GPT-6.2-Sol; GitHub-auth popup in that take is outside every used window (<190s).
- Jira API token was re-minted for filming (box wipe); never on screen.

## Files
7.5-v3.1.mp4.part00..04 + join.sh; sha256-final.txt; playback-evidence.mp4; sha256-parts.txt; ffprobe.txt; framemd5-final.txt (8408), framemd5-master-intro.txt (426), framemd5-master-outro.txt (366); freeze-final.txt; qa-frames.zip; narration.zip.
