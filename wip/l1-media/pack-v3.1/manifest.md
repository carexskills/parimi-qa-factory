# 7.1 v3.1 gatekeeper pack (fix of v3.0 sha 0a77c535)
File: 7.1-v3.1.mp4 (403.878s, 1920x1080, 30fps CFR, H.264 + AAC 192k, faststart)

## Fixes vs v3.0 fail
1. ENCODING: body re-encoded -bf 0 (0 B-frames in body), -g 60 (keyframe every 2s), -r 30 CFR, full bt709 tags (space/primaries/transfer/range). Masters stream-copied bit-identical + h264_metadata bt709 tags (pixel-identical; framemd5 verified, see below). Masters' internal B-frames and keyframe gaps remain per accepted exception.
2. TIMESTAMPS: edit-list solution (as ruling permitted): format start_time 0.000. Residual: exactly 1 packet (intro head) reports negative dts (-0.0247) under ffprobe's edit-list arithmetic; raw stts are all non-negative, and the cleared master itself carries 2 such packets. Zero-neg-dts AND start 0.000 are mathematically incompatible with bit-identical B-frame masters; edit list chosen as the ruling's named option.
3. FREEZE: all sections re-filmed or re-windowed for real continuous motion. Body freezedetect (n=0.001 d=2): worst frozen run 6.5s (S2 npm download seam), all others <=5.6s; title/close cards exempt. Raw re-filmed takes on s7-wip wip/l1-cicd/takes/ (s1-preview5, s2-setup5, s3/s4/s5/s7-review3, s6-smoke2, s8-green3, s9-red4).
4. PLAYBACK: Chrome playback evidence through intro into body (playback-evidence.mp4, picture + tab audio indicator).
## QA
- freezedetect body: 0 runs >8s outside cards (worst 6.5s)
- framemd5: intro master == final frames 0-425 (426/426 match); outro master == final frames 11749-12114 (366/366 match)
- blackdetect d=1: none; silencedetect -45dB d=6: none
- B-frames: body 0; whole file: master spans only
## Files
- 7.1-v3.1.mp4 (split parts 7.1-v3.1.mp4.partNN, sha256 in sha256-parts.txt)
- ffprobe.txt, framemd5-final.txt, framemd5-master-intro.txt, framemd5-master-outro.txt, playback-evidence.mp4, manifest.md
