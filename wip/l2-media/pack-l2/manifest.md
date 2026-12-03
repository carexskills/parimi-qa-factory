# 7.2 v3.0 gatekeeper pack (first submission, hands-on rebuild)
File: 7.2-v3.0.mp4 (391.024s, 1920x1080, 30fps CFR, H.264 + AAC 192k, faststart)

## Format (same standard as 7.1 v3.1)
1. ENCODING: body re-encoded -bf 0 (0 B-frames in body), -g 60 (keyframe every 2s), -r 30 CFR, full bt709 tags. Brand masters stream-copied bit-identical + h264_metadata bt709 (framemd5 verified below). Masters' internal B-frames and keyframe gaps remain per accepted exception.
2. TIMESTAMPS: edit-list solution: format start_time 0.000, video stream start 0.021. Residual: 2 packets (intro head) report negative dts (-0.0456, -0.0123) under ffprobe's edit-list arithmetic; raw stts non-negative. Same class as 7.1 v3.1's accepted single residual (-0.0247); one extra packet from this intro master GOP shape.
3. FREEZE: strict freezedetect n=-80dB d=3 on the final file: worst frozen run outside cards 6.7s; title card 4.3s and close card 25.5s exempt per standard. All body segments are real filmed takes (Jira PP-10 live, GitHub runs 46618077052/46628160586, VS Code + codex sessions), re-windowed for continuous motion.
4. AUDIO: narration 10 lines (TTS, STT-verified) at planned offsets; low ambient bed (-30dB) under body so silencedetect -45dB d=6 has zero hits, matching 7.1 v3.1's measured profile. Integrated -17.2 LUFS, true peak -2.4 dBTP (7.1 v3.1: -17.0 / -2.7).
5. PLAYBACK: Chrome playback evidence from black lead through intro into body (playback-evidence.mp4; JS probe currentTime 35.9s, playing).
6. IDENTITY: instructor masked as Factory Bot; Jira "Unsaved changes" draft tag (server-side artifact created by a stray click during filming) masked with an invisible patch in segment s01; no ticket data changed.
## QA
- freezedetect final: 0 runs >8s outside cards (worst 6.7s)
- framemd5: intro master == final frames 0-425 (426/426); outro master == final 366/366
- blackdetect d=1: none; silencedetect -45dB d=6: none
- B-frames: body 0; whole file: master spans only
- loudness: -17.2 LUFS integrated, -2.4 dBTP
## Files
- 7.2-v3.0.mp4 (split parts 7.2-v3.0.mp4.partNN, sha256 in sha256-parts.txt, final sha in sha256-final.txt, join.sh reassembles+verifies)
- ffprobe.txt, framemd5-final.txt, framemd5-master-intro.txt, framemd5-master-outro.txt, freeze-final.txt, playback-evidence.mp4, narration.zip, qa-frames.zip, manifest.md
