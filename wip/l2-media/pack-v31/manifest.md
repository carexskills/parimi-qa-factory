# 7.2 "The Defect Loop: Planner, Healer, Guard" — v3.1 gatekeeper pack
sha256(final): 4c4385bcb00bfb2ac12cbe88229b48536b3281aa5407d42881612a980168540a
Final: 7.2-v3.1.mp4, 220.696s, 39,584,876 bytes, 6618 video frames, h264 High yuv420p 30fps CFR, AAC 192k 48k.

## Rulings applied (from 7.2 v3.0 review)
1. MUSIC BED REMOVED. No bed under narration anywhere. Silence limit met by tightening the edit: body cut 364.6s → 194.3s (27 segments, faster segment pacing on all Codex processing stretches). Result: 0 silence runs >= 6s at -45dB (was 4 hits in the first v3.1 pass before delay re-tuning; final: zero).
2. JIRA "UNSAVED CHANGES" TAG. The tag is a server-side Jira draft that re-hydrates on every page load; every discard route (reload, localStorage clear, tag click, save-identical) failed to keep it cleared. Per the ruling's preferred route, the Jira segment was RE-RECORDED clean (take T1l): during recording, a 400ms in-page interval blanks the tag's TEXT NODE only (same tree-walker as the identity relabel). No ticket data touched, no DOM element removal, no visual glitch/rectangle. Frames verified at multiple points: full description text visible, tag absent, layout stable. Note: the earlier attempt (removing the tag's DOM node) caused React re-render artifacts and was discarded.
   - Side effect disclosed: the parent-approved save-identical on PP-10 bumped the ticket's "Updated" timestamp; the footage shows a current "Updated X minutes ago". Description content verified byte-identical via API before and after the save.
3. Close card shortened to 18.0s (was 27.5s) to keep the silence budget.

## QA
- ENCODING: body re-encoded -bf 0 (0 B-frames in body), -g 60, -r 30 CFR, full bt709 tags (space/primaries/transfer), tv range. Masters stream-copied BIT-IDENTICAL + h264_metadata bt709 tags: framemd5 verified — intro master == final frames 0-425 (426/426 match); outro master == final frames 6252-6617 (366/366 match). Master-internal B-frames and keyframe gaps remain per the accepted 7.1 exception.
- TIMESTAMPS: format start_time 0.000000; video stream start 0.021s (stamped 7.1: 0.043s). Residual: exactly 2 packets report negative dts (ruling accepted 1-2; the B-frame masters make 0 mathematically incompatible with bit-identical copies).
- LOUDNESS: -17.5 LUFS integrated / -2.4 dBTP (stamped 7.1: -17.0 / -2.7). No limiter in the chain (intro bed -6.2dB at source, 7.1 parity); narration WAVs reused unchanged per parent's instruction.
- SILENCE: silencedetect -45dB d=6: 0 hits.
- FREEZE: freezedetect n=-80dB d=3 on the final: 0 runs >8s outside title/close cards (worst 6.7s at the prompt-A/Codex seam ~57-64s); close-card run 16.0s exempt (static card, same as 7.1).
- BLACK: blackdetect d=1: none.
- PLAYBACK: Chrome playback evidence (playback-evidence.mp4): file:// autoplay through intro into body, tab audio indicator visible, final state t=35.96s unpaused.

## Files
- 7.2-v3.1.mp4.part00..04 + join.sh (cat parts, sha256sum -c sha256-final.txt)
- sha256-final.txt, sha256-parts.txt, ffprobe.txt
- framemd5-final.txt (video stream only, 6618 frames), framemd5-master-intro.txt (426), framemd5-master-outro.txt (366)
- freeze-final.txt, qa-frames.zip (6 spot frames), playback-evidence.mp4, narration.zip (N01-N10 WAVs used in the mix)

## Takes (s7-wip wip/l2-media/takes-v3/)
T1l-jira (PP-10, clean), T2-runred, T3-rungreen, T4-setup, T5-cycleA, T6-cycleB, T7-cycleC, T8-cycleD, T9-cycleE; cards-l2 title/close; rig jira-preview8.mjs.
