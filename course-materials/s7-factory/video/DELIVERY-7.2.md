# DELIVERY 7.2 — The Defect Loop: Planner, Generator and Healer in CI

**Lecture:** Udemy 59682803 (Section 7, item 2) — Video lecture, unpublished (publishing is Sam's call)
**Video file:** `1-S7-L2-defect-loop-working.mp4` (uploaded 2026-12-01, status Processing at upload)
**Working copy:** ~/qa/video-s7/up/S7-L2-defect-loop-working.mp4 (5,618,863 B)
**Master:** ~/qa/video-s7/7.2/S7-L2-defect-loop.mp4
**Script:** course-materials/s7-factory/s7-l2-defect-loop.md (HEAD 465d7b2, ticket PP-4)

## Media profile
1920x1080, 30 fps, H.264 yuv420p + AAC 48 kHz stereo, faststart. Duration 3:29.95 (209.954s).

## Timeline
| Span | Content | Narration |
|---|---|---|
| 0.0-14.2 | SIA intro | - |
| 14.2-18.2 | Title card (navy/gold) | - |
| 18.2-44.2 | Jira PP-4 + Bug PP-10 pan/zoom | N01 @19.0 |
| 44.2-58.7 | Planner (read-only) | N02 @45.0 |
| 58.7-74.2 | Generator (workspace-write) | N03 @59.5 |
| 74.2-88.2 | Healer (3-round cap) | N04 @75.0 |
| 88.2-120.2 | Cap reached: defect agent log + defect summary + green summary | N05 @89.2 |
| 120.2-134.7 | Jira write-back receipts | N06 @121.0 |
| 134.7-169.7 | Live dispatch of run 46743434285 on camera | N07 @136.0 |
| 169.7-189.7 | That run's result: Bug PP-11 filed (BR-BOOK-01), HOLD | N08 @171.0 |
| 189.7-197.7 | Close card | - |
| 197.7-209.9 | SIA outro | - |

## Evidence notes
- Live run dispatched on camera: https://github.com/carexskills/parimi-qa-factory/actions/runs/46743434285 — completed 23m42s, filed Bug PP-11 ([BR-BOOK-01]) and put PP-4 on HOLD: the defect loop shown end-to-end on real footage.
- Earlier runs referenced: defect run 46618077052, green run 46628160586 (both PP-4).
- The app defect BR-BOOK-01 was fixed for real afterwards (app commit b4fdf9b); the lesson's closing line says the app was fixed and the next run went green - confirmed by the follow-up run dispatched 2026-12-01 (run 46758254581).

## QA evidence
- Highlight boxes (#F5A623, t=6) verified on-target: PP-4 labels/defect comment (t=25), planner output contract (t=50), healer rows (t=95, rebuilt and re-verified), live dispatch terminal (t=145), run #30 summary (t=178), title card (t=16).
- blackdetect: 3 flashes, all byte-identical to the delivered 7.1's intro/outro brand transitions - not defects.
- Silences: all planned (title 4s, transitions, dispatch-watch pause per pause-don't-speed-up, close).
- Audio: N01-N08 Sadaltager, window peak -2.9 dB.
- Not frame-viewed: intro/outro/close spans (assets byte-identical to verified 7.1 frames).
