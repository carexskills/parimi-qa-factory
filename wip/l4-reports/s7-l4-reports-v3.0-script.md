# s7-l4 — Reports: evidence people can trust (v3.0, hands-on rebuild)

v3.0 rules (Sam 2026-12-03 16:44): short LIVE preview first; every step built live;
students only paste prompts; minimal slides; instructor never types file contents.
Scope identical to the v2.0 script (course-materials/s7-factory/s7-l4-reports.md in
repo-wip): preview PP-8, empty-folder build of writeback.mjs (comment + label),
receipts, report.yml in CI, factory report job + artifacts, rule card, learner task.
Drift-check beat stays out of scope (v2 decision).

## Slides (cards only, like 7.3 v3.1)

- Title card: "Section 7 · Lecture 7.4 — Reports: evidence people can trust" (SIA navy/gold).
- Rule card: "A report that cannot be checked against the run is not a report."
- Close card: "YOUR TURN — Write the write-back. Post the comment. Keep the receipts."

## Narration (N01–N10)

N01 (preview, PP-8 live tour): This ticket is the finished product. One factory run ended, and the ticket tells the story by itself: what happened, which run to open, and the state in labels. By the end of this lesson you will have written the script that writes comments and labels like this — from an empty folder, with one prompt.

N02 (setup terminal): Start with nothing. Make a new folder, s7-reports, and step into it. Check Node is here — we installed it in section two. That is all we need: one folder, Node, and a text editor. No packages to install.

N03 (env vars, masked): The script needs three secrets from the environment: where your Jira is, which account it acts as, and the API token that proves it may write. The token never goes into the script — the environment carries it. You made a token exactly like this in section two.

N04 (Prompt A, codex working): One file does it all, and Codex writes it. The prompt asks for writeback dot m j s: read the three environment values, build the Basic authorization header, one fetch per call, throw on any answer that is not OK, two commands — comment and label — and a one-line JSON receipt for each. Paste it, and watch.

N05 (review writeback.mjs): Read what you got. The helper joins email and token with a colon, base64-encoded, and sends one fetch. Jira does not take plain text for comments — it wants a small document object, one paragraph per line. The comment command posts to the issue's comment path and prints the receipt: commented, the key, the new comment id. One line in the log that proves the write happened.

N06 (run comment, refresh ticket): Run it. There is the receipt. Now the moment that matters — refresh the ticket in Jira. The comment is really there, written by the script Codex just wrote, one short file after an empty folder.

N07 (run label): Labels are one more call: PUT to the issue itself, with an update block listing each label to add. Run it — another receipt — and the label sits on the ticket. Comment and labels: that is the core of the write-back the factory uses at the end of every run. Same calls. Same receipts.

N08 (Prompt B, report.yml, factory report job + artifacts): Last file: the workflow that runs this in CI, so no human ever runs it by hand. A manual trigger while we learn, one job, three steps: check out, set up Node, run the script — with the same three values coming from the repository's secrets, never from the file. This is the shape of the report job the big factory runs at the end of every run. And every factory run carries artifacts like these: agent-evidence and run-manifest.

N09 (predict, artifacts panel): Predict: which artifact does a reviewer open when the healer changed a test? [PAUSE 5s] agent-evidence — the healed file under tests, next to the plan it implements under specs and plans.

N10 (rule card + close): The rule one last time: a report that cannot be checked against the run is not a report. Comment, labels, link back to the run — all written by a script you can read in one sitting. Build it, post your two receipts, and keep them.

## Learner task (close card + description)

Build the same two commands in your own empty folder, post one comment and one
label to your course ticket, and save the two receipt lines. Deliverable:
writeback.mjs plus receipts-<yourname>.md with the two JSON receipts pasted in.

## Shot list (takes to film)

- T1-preview: Jira PP-8 live (vault login "Atlassian Jira (Skills In Action)"),
  wiggle/hover tour: comment thread, run URL highlight, labels. ~25s.
- T2-setup: terminal, mkdir s7-reports && cd, node --version. ~15s.
- T3-env: terminal, three export NAMES visible, values masked (approach from v2
  T2-env-names take; never a real value on screen). ~15s.
- T4-codexA: VS Code + codex TUI, paste PROMPT-A, codex writes writeback.mjs +
  comment.txt, full working beat. ~60s raw.
- T5-review: writeback.mjs in editor, selection-drag tour (helper, adf, comment,
  label, receipts). ~30s.
- T6-run-comment: terminal run comment command, receipt; Chrome refresh PP-x,
  comment visible. ~25s.
- T7-run-label: label command, receipt; ticket shows label. ~20s.
- T8-codexB: paste PROMPT-B, codex writes .github/workflows/report.yml; review. ~45s raw.
- T9-factory-report: factory.yml report job read (logged-out or guest Chrome,
  addInitScript identity relabel) + run 46582684672 artifacts panel
  (agent-evidence, run-manifest) + 5s predict hold. ~35s.
- Cards: title/rule/close PNG builds.

## Filming-time decisions / grounding

- Lesson ticket: create FRESH at filming time (no intake labels, factory never
  picks it up); key appears on screen, not in this script. PP-14 was v2's.
- Dispatch of report.yml: v2 reference take l4-media/E2b-dispatch.mp4; decide
  target repo at filming (secrets JIRA_BASE_URL/JIRA_EMAIL/JIRA_API_TOKEN).
- PP-8 thread + labels verified live 2026-12-02 (v2 grounding); re-verify at filming.
- Run 46582684672 artifacts verified: agent-evidence, run-manifest, intake.
- Local Jira API token for the course account (id.atlassian.com, revocable)
  needed for the local runs; never on screen.
- jira-writeback.cjs production shape (comment/label/ADF/Basic/receipts) verified
  in repo 2026-12-04; factory.yml report job lines 564-846 verified same day.
