# s7-l4 — Reports: evidence people can trust (v2.0, empty-folder build)

## Slides

**Slide 1 — Title.** "Reports: evidence people can trust." Navy/gold, SIA.

**Slide 2 — The rule (only theory slide).** A report that cannot be checked
against the run is not a report. Every run ends with evidence on the ticket:
a comment, labels, and a link back to the run.
[Diagram: run -> comment + labels + link.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Finished product first: the PP-8 ticket after a real factory run (comment,
  labels). Then the whole lesson is one continuous build from an empty
  folder, every command and every line typed and explained in order, for a
  student who knows nothing.
- Mask: the API token and the account email are never shown; env var names
  are shown, values are pasted masked (the course tokens PDF shows where the
  token comes from).
- No long waits: the script runs in seconds.

## Script

[SCREEN: PP-8 with the factory comment thread: the failed-run comment, the
run link, labels agent-done / agent-failed / parimipractice / sign-in.]
N01: "This ticket is the finished product. One factory run ended, and the
ticket tells the story by itself: what happened, which run to open, and the
state in labels. [HIGHLIGHT: the run URL in the comment.] By the end of this
lesson you will have written the script that writes comments and labels like
this - from an empty folder, every line yourself."

[SCREEN: file manager or terminal, empty folder.]
N02: "Start with nothing. Make a new folder, s7-reports, and step into it.
[COMMAND: mkdir s7-reports && cd s7-reports] Empty. Check Node is here - we
installed it in section two. [COMMAND: node --version] That is all we need:
one folder, Node, and a text editor. No packages to install."

[SCREEN: the course tokens PDF page, then a terminal where three export
lines are typed with masked values.]
N03: "The script needs three secrets from the environment: where your Jira
is, which account it acts as, and the API token that proves it may write.
[COMMAND, values masked: export JIRA_BASE_URL=..., export JIRA_EMAIL=...,
export JIRA_API_TOKEN=...] You made a token exactly like this in section
two; the tokens PDF in the resources shows the screen again. Never paste the
token into the script - the environment carries it."

[SCREEN: editor, new file writeback.mjs; the jira() helper is typed.]
N04: "One file: writeback.mjs. First the helper that talks to Jira.
[TYPE, line by line:] read the three environment values; build the Basic
authorization header - that is the email and token joined with a colon,
base64-encoded; then one fetch with the method, the path, and a JSON body.
If Jira answers anything but OK, we throw its message so a failed run is
loud, not silent."

[SCREEN: same file; the adf() function and the comment command are typed.]
N05: "Jira does not take plain text for comments - it wants a small document
object: one paragraph per line. [TYPE adf().] Then the comment command
itself: POST to /rest/api/3/issue/, the ticket key, /comment, with that
document as the body. [HIGHLIGHT: the path.] When it succeeds, Jira answers
with the new comment's id - and we print one line of JSON as a receipt:
commented, the key, the id. One line in the log that proves the write
happened."

[SCREEN: terminal. node writeback.mjs comment <ticket> runs; the receipt
prints. Then the browser: refresh the ticket, the comment is there.]
N06: "Run it. [COMMAND: node writeback.mjs comment PP-<lesson ticket>]
There is the receipt. [HIGHLIGHT: the JSON line.] Now the moment that
matters - [SCREEN: refresh the ticket in Jira] - the comment is really on
the ticket, written by the script we just wrote, one short file after an
empty folder."

[SCREEN: editor; the label command is typed. Then run it; labels appear on
the ticket.]
N07: "Labels are one more call: PUT to the issue itself, with an update
block - each label to add listed under labels. [TYPE, then COMMAND: node
writeback.mjs label PP-<lesson ticket> --add report-checked] Another
receipt. [SCREEN: the ticket] And the label sits on the ticket. Comment
and labels - that is the core of the write-back the factory uses at the
end of every run. Same calls. Same receipts."

[SCREEN: create .github/workflows/report.yml, typed and explained block by
block: on workflow_dispatch, one job, checkout, setup-node, run the script
with the three secrets from the repo's secrets.]
N08: "Last file: the workflow that runs this in CI, so no human ever runs it
by hand. [TYPE report.yml.] A manual trigger while we learn, one job, three
steps: check out the repo, set up Node, run the script - with the same three
values coming from the repository's secrets, never from the file. This is
the shape of the report job the big factory runs at the end of every run:
the comment we opened with on PP-8 was written by exactly this kind of job.
And every factory run carries artifacts like these - [SCREEN: artifacts
panel of run 46582684672] - agent-evidence and run-manifest."

[SCREEN: rule card.]
N09: "The rule one last time: a report that cannot be checked against the
run is not a report. Comment, labels, link back - all written by a script
you can read in one sitting. Your turn now."

**Learner task.** Build the same two commands in your own empty folder, post
one comment and one label to your course ticket, and save the two receipt
lines. Deliverable: `writeback.mjs` plus `receipts-<yourname>.md` with the
two JSON receipts pasted in.

[Outro.]

## Resources

- writeback.mjs from this lesson (in the code zip)
- S7-Prompts-Commands-7.4.pdf
- docs/jira-api-tokens.md (where the API token comes from, read/write split)
- Reference: factory run 46582684672 (artifacts: agent-evidence, run-manifest)
- Reference ticket: PP-8 (factory comment thread and labels)

## Grounding notes (for review, not on screen)

- comment/label calls, ADF body shape, Basic auth, receipt lines: taken from
  the production scripts/jira-writeback.cjs (comment, label functions) that
  the real factory runs; receipts verified in real run logs.
- PP-8 comment thread and labels verified live 2026-12-02.
- Artifacts on run 46582684672 verified: agent-evidence, run-manifest, intake.
- Node has fetch built in (Node 18+; section 2 installs current LTS).
- The lesson ticket for the filmed run is created fresh at filming time (no
  intake labels, so the factory never picks it up); the key appears on
  screen, not in this script.
- Filming needs a local Jira API token for the course account (created at
  id.atlassian.com, revocable); it never appears on screen.
