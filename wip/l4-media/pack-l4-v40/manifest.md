# 7.4 v4.0 — Reports: evidence people can trust (pack for gatekeeper)

Final: 7.4-v4.0.mp4, 8969 frames (426 intro + 8177 body + 366 outro), 298.990s, start 0.000.
sha256: 559eaad100288e80cfb159b522eee584645dd6059a812fb03c1e937ad4090e5a
Join parts with join.sh, then verify against sha256-final.txt. Part shas in sha256-parts.txt.

## What changed vs v3.0 (stamped sha 9b9302a7...)
Beats A and B now follow Sam's Codex-wait rule: the narrator announces the recording
stops, the video cuts, and resumes to the COMPLETE Codex response shown top to bottom.
New body order: s00 s01 s02 s03 s04a s04b s04c s05 s06 s07 s08a1 s08b s08a2 s08a3 s09 s10a s10b.
- s04a: prompt + paste + Working start (take 52-76).
- s04b: Working tail, slow zoompan (take 96-109; source had an 8.37s timer-only static run).
- s04c: cut to the complete beat-A response (take 115-123.5).
- s05: file tours (take 123.5-155).
- s08a1: beat-B paste + Working start (take 156-170).
- s08b: factory report + writeback calls (T9 take 12.5-34.5, re-cut shorter than v3.0).
- s08a2: Working tail (take 180-190.5).
- s08a3: cut to the complete beat-B response, slow zoompan (take 194-202.5; source fully static).
- s01 s02 s03 s06 s07 s09 re-encoded from the same takes/offsets as the stamped v3.0
  (s07/s09 keep their tpad clone tails, 126f and 31f).
- Narration N01-N10 = v3.0 WAVs, same gains; delays re-placed; N04 ends on "Paste it and
  watch" into the beat-A stop line (NB1); N08 spans paste + report; NB/NA lines as in 7.6/7.5.
- No new filming: all session footage from the existing T4/T9 takes.

## QA (full logs in this pack)
- Silence (-35dB, d=2): only the title beat 14.2-18.4 (4.2s). No other runs. (silence-final.txt)
- Freeze (-80dB, d=3): non-card max 7.37s (86.755-94.122, static prompt view before the paste).
  Card runs: rule card 6.0s (268.656-274.656), close card 10.0s (276.656-286.656), exempt.
  (freeze-final.txt)
- Loudness: full -17.0 LUFS; intro -16.9; body -17.0; outro -16.9 (regions within 0.1 LU).
  True peak -2.6 dBTP. No limiter.
- Masters: intro 426/426 and outro 366/366 bit-identical (framemd5-master-*.txt vs final).
- Container: start 0.000; 2 negative-dts packets (same accepted pattern as 7.5/7.6 v4.0).
- Playback evidence: Chrome autoplay capture, intro + title card + body start playing
  (playback-evidence.mp4, 32s).
