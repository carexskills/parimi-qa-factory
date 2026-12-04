# 7.4 v3.0 EDL (body timeline; add 14.200s for absolute/final times)

Intro master 14.200s (own bed at -6.0dB), body, outro master 12.200s (bed -5.3dB delayed to outro start; N10 tail may run into outro).

Body layout (gaps 1.000s arithmetic between narration blocks; title beat 4.200s silent):
- S0 title.png card         0.000-4.200   (silent title beat, <=4.3s)
- S1 T1-preview-pp8.mkv     4.200-25.600  N01 @ 4.200 (20.400) window: take 2.0-23.4
- S2 T2-setup-env.mkv      25.600-44.920  N02 @25.600 (18.320) window: take 0.0-19.32 (mkdir, node --version)
- S3 T2-setup-env.mkv      44.920-64.520  N03 @44.920 (18.600) window: take 19.32-37.92 (3 masked exports + ls)
- S4 T4-T5-T8 session      64.520-92.800  N04 @64.520 (27.280) window: take 54-82 (PROMPT-A visible -> paste -> Working)
- S5 T4-T5-T8 session      92.800-125.080 N05 @92.800 (31.280) window: take 112-144 (completion summary + selection tours)
- S6 T6-run-comment.mkv   125.080-141.840 N06 @125.080 (15.760) window: take 2.0-18.8
- S7 T7-run-label.mkv     141.840-165.240 N07 @141.840 (22.400) window: take 2.0-21.2 + end-freeze ~2.2 (<=8s ok)
- S8a T4-T5-T8 session    165.240-177.240 N08 @165.240 (36.520) window: take 156-168 (PROMPT-B editor -> paste -> Working)
- S8b T9-factory-report   177.240-202.760 N08 cont. window: factory.yml report job + run summary (take ~10-35.5)
- S9 T9b-artifacts.mkv    202.760-218.480 N09 @202.760 (14.720) window: artifacts panel + 5s predict dwell
- S10a rule.png card      218.480-226.480 N10 @218.480 (19.600; tails over both cards)
- S10b close.png card     226.480-238.080 N10 ends 238.080
- body end ~238.600 (+0.5s close hold). Final duration ~ 14.2 + 238.6 + 12.2 = 265.0s.

Absolute adelays (ms) = body offset + 14200:
N01 18400, N02 39800, N03 59120, N04 78720, N05 107000, N06 139280, N07 156040,
N08 179440, N09 216960, N10 232680. Outro bed delay = 14200+238600 = 252800.
Per-WAV loudness gains: measure like 7.2 v3.2 (target -17.0 LUFS integrated,
intro/body/outro within 0.2 LU, TP <= -2.4, no limiter, no music bed under body).

## T4 session internal map (verified 04:34)
- 0-12 VS Code welcome; ~25 codex TUI open; 50-60 PROMPT-A.md in editor; ~67 paste; 70-110 Working; ~112 completion summary ("Worked for 46s"); 112-150 review tours (adf L42 ~135, top L1-30 ~155); ~160 PROMPT-B paste; 160-190 Working; ~193 completion ("Worked for 22s"); end idle.
- S4 window: take 54-82 (PROMPT-A visible -> paste -> Working). S5 window: take 112-144 (summary + tours). S8a window: take 156-168 (PROMPT-B -> paste -> Working 5s).
- T9/T9b internal windows: pin at segment-build time.

## T9/T9b internal map (verified 04:35)
- T9 (78.1s): 0-10 factory.yml intake/manifest L452-496; 12-30 report: job L551-597 (L564 highlighted ~15); 32-50 writeback calls L619-665 (L632 highlighted ~35); 52-78 Actions run summary factory #18 (Success 28m13s, job graph, annotations; artifacts list ~75).
- T9b (42.1s): 0-10 run summary top (job graph); 12-26 annotations; 27-33 artifacts panel (agent-evidence 242KB, intake, run-manifest rows); BLACK after ~33.5 (unusable tail).
- S8b window: T9 take 12.5-38.0 (25.5s; report job L564 -> writeback calls L632). S9 window: T9b take 18.5-33.2 (14.7s; annotations -> artifacts panel rows, dwell = predict hold).
