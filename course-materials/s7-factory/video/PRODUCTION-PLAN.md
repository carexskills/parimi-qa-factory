# Section 7 video production plan (governance v2.0, 2026-11-30)

Rule revision: SIA Instinct Universal Course Development Governance & Corrective
Operating Standard v2.0 (30 Nov 2026, file-25345dd4.pdf) + locked lesson-video
rules (memory: course-production/lesson-videos.md, narration-voice.md).
Sam's mapping note (via main, 15:06): the rule book was written for the Sheets
course; the 5 hands-on rules apply to Playwright with Playwright/browser in
place of Sheets. Latest explicit user instruction wins (v2.0 §2 row 1): Sam,
30 Nov ~15:06 - "build Section 7 videos in parallel now, stick to the rule book".

## G0 preflight (this stage)

- [x] Rules loaded: v2.0 PDF read in full; memory rules (1.6 format, narration
      voice, masking, Claude-wait pause rule, intro/outro, orange highlight =
      light orange per v2.0 §2, navy+gold brand) read.
- [x] Curriculum source: course-materials/s7-factory/*.md (8 lesson plans with
      scripts already drafted), udemy-upload.md, mini-project-7.md.
- [x] Udemy state audited live 30 Nov 14:38: Section 7 unpublished, 8 lectures
      with article placeholders + all resources, Quiz 7 (5 MCQs), Assignment 7.
- [x] Subject class (v2.0 §5): Programming + AI/LLM/agents. Real work = create
      files, type code, run commands in the actual repo; real GitHub Actions,
      Jira and Docker UI. Evidence = runnable source + run URLs + captured
      output.
- [x] Media profile (v2.0 §10): MP4, H.264 High L4.0, 1920x1080, 30 fps CFR,
      yuv420p, keyframes every 2s (g=60), no B-frames, BT.709, AAC 48 kHz
      stereo, fast start, av start 0, ~6 Mbps.
- [x] Recording rig validated (G6 rehearsal): Xvfb 1920x1080x24 + real Chrome +
      /usr/bin/ffmpeg x11grab -> real 8s capture of the live public repo page,
      probe: h264 High, 1920x1080, 30/1, yuv420p, bt709, MP4. Frame visually
      inspected (real page, no clipping). Rig test file: /tmp/rig-test.mp4
      (sandbox-local).
- [x] Accounts for recording: GitHub repo is public (run pages viewable
      logged-out); dispatch via `gh` in terminal with the qa-factory PAT
      (mask the token; never on screen). Jira via vault login "Atlassian Jira
      (Skills In Action)" when a lesson shows Jira; mask account email per
      standing rule. GitHub browser login available in vault if needed.

## Per-lesson gate status

All 8 lectures: G0 passed (this file). G1 design + G5 resources: done in the
lesson .md files and on Udemy. G2 technical: steps validated during the
capstone build (promote run 46315811739 green, halt proof run 46314861959,
factory evidence runs for PP-8 pending credits). G3 scripts: drafted per
lesson .md, need v2.0 pass (natural narration, predict pauses, CRODF).
G4/G6-G8: not started.

| Lesson | Recording blockers |
| 7.1 stage ladder | none - promote.yml needs no OpenAI; pilot candidate |
| 7.2 defect loop | factory run needs OpenAI credits (PP-8) |
| 7.3 git review | needs a real factory PR (OpenAI credits) |
| 7.4 reports | Jira write-back footage needs a factory run (credits) |
| 7.5 scaling | nightly/concurrency footage needs credits |
| 7.6 maintaining | mostly runbook/UI - unblocked |
| MP7 brief/walkthrough | walkthrough needs the full factory run (credits) |

## Pilot (v2.0 §13.7): Lesson 7.1

Full pipeline on 7.1 first, submit evidence package for acceptance, then
scale to 7.6 and the credit-blocked lessons as credits return.

## Open dependencies (asked of main 30 Nov)

1. Narration voice: no TTS tool in this task's tool surface. Need the Sadaltager
   Telugu-accent pipeline used for earlier courses (service/account).
2. Permanent intro/outro clips: location of the two clips Sam sent 28 Nov
   22:48 (backed up by an earlier agent; not in this workspace).
3. Standing: OpenAI credits + parimipractice-app PAT scopes (reported; wake
   monitoring).

## Operating rules for this production

- No Udemy upload/publish without explicit Sam approval (v2.0 §12); deliver
  review package + manifest per lesson. Section 7 stays unpublished.
- One voice, natural teaching, no reading; prediction pauses; pause recording
  during long waits instead of speeding up.
- Light-orange highlights on the exact value/command being discussed;
  selective zoom only on new areas; no highlight of blank screens.
- No secrets on screen ever; mask account emails; introduce every resource
  file in the lesson that ships it.
- Full-video watch + full-audio listen before delivery; per-lesson delivery
  manifest with UCF 13/13 x 10/10 evidence or logged defect.
