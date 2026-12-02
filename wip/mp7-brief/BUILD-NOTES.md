# MP7 Brief build notes (s7-mp7-brief.mp4, 217.933s, sha 2fa9e6cb3c853ec8d48a6b5c01ffda1846dd032bd4fd31e509a5dbe0db889c6f)
Segments (30fps): title card 4.0s (s7-mp7-title.png in repo title-cards) / jira still 16.5s / pr3 still 13.0s / mission 17.12 / checklist 66.24 / rules 23.96 / acceptance 46.68 / close 4.0 (s7-close.png).
Stills scale/pad 1920x1080 on 0A1A2F. Body-only encode h264 High L4.0 yuv420p g60 6M, timescale 15360; intro/outro stream copies; concat -c copy.
Narration offsets: N01 18.7 / N02 47.7 / N03 64.82 / N04 131.06 / N05 155.02 (WAVs stereo 48k, in ~/qa only).
Gains: intro bed -6.2dB @0, outro bed -5.0dB @205.733; N01 -0.9 N02 +0.1 N03 -0.4 N04 -1.0 N05 -0.4. amix normalize=0, aac 192k.
QA: PSNR inf/inf; loudness -17.0/-17.0/-16.9 full -17.0; black 0-0.73 master lead-in; silence = planned title/close beats only; faststart ok.
