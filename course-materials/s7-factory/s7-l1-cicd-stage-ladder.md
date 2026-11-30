# s7-l1 — CI/CD: the stage ladder and build-once promotion

## Slides (one theory slide + title/close)

**Slide 1 — Title.** Section 7, Lesson 1. "CI/CD: the stage ladder and
build-once promotion." Navy background, gold title, SIA brand.

**Slide 2 — The rule (only theory slide).** Build one image. Deploy the same
digest to preview, int, uat, prod-sim. Test at each stage. A failed stage
stops the line. [Diagram: one box "build: sha-905b04d" feeding four env boxes
with a gate between each.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Intro (permanent course intro), then straight into the finished product:
  the green promote run in the Actions tab.
- Two recording pauses: while the preview stage deploys (~2 min) and while
  uat runs the full suite (~3 min). Narrate the pause, stop recording, resume
  on the green check.
- Mask: the Jira account email in the Jira header if it appears; GitHub
  avatar menu if opened.
- Length: as long as the build takes; no fixed target.
- Deliverable file for Resources: `docs/promotion.md` (already in the repo).

## Script (recorded live in the repo + Actions tab)

[SCREEN: Actions tab, the completed promote run, all six jobs green.]
"This is a finished promotion. One image digest - [HIGHLIGHT: the digest line
in the resolve job log] - travelled through four environments, and Playwright
tested it at every stop. In this lesson we build the workflow that did this,
and you will run it yourself."

[SCREEN: docs/promotion.md open, the rule paragraph.]
"Read the rule with me: build once, deploy by digest, test per stage, halt on
failure. [ZOOM: 'A tag is a name someone can point at different bytes later.
A digest is the bytes.'] Why digest and not tag? Pause and answer that for
yourself before I show you." [PAUSE 5s.]

[SCREEN: .github/workflows/promote.yml in the editor.]
"Here is the whole ladder. [HIGHLIGHT: the resolve job.] The first job turns
the tag into an immutable digest. Everything below deploys exactly that
string."

[SCREEN: scroll to the preview job.]
"Every stage is the same four moves: check out the tests, write the
environment's secrets, start the app with APP_IMAGE set to our digest, run
that stage's tests. [HIGHLIGHT: APP_IMAGE= line.] Same digest everywhere -
that is the whole trick."

[SCREEN: the needs: lines between jobs.]
"And this is the halt. [ZOOM: needs: [resolve, preview] on the int job.] If
preview fails, int never starts. I proved this with a real failure earlier -
" [SCREEN: the failed run 46314861959, preview red, int/uat/prod-sim grey.]
" - preview could not pull the image, and look: three stages skipped, the
summary recorded where the line stopped. No half-promoted build."

"Your turn to predict: uat runs the full suite and it fails. What state is
prod-sim in?" [PAUSE 5s.] "Untouched. The failure never reaches it."

[SCREEN: dispatch promote.yml manually with the released image.]
"Now you run it. Workflow dispatch, image is the digest from the release
run - built from your own commit, not a tag - qa_ref is main. Run."
[Narrate the pause; STOP RECORDING. Resume when preview is green.]

[SCREEN: jobs going green one by one.]
"Preview green - smoke passed. Int green. Uat runs the full suite -"
[STOP RECORDING; resume on uat green.] "- and prod-sim runs only the
read-only tests, because tests never write there. [HIGHLIGHT: the @readonly
grep in the prod-sim step.]"

[SCREEN: the summary job.]
"One page tells the story: every stage, its result, and the digest that
travelled. Screenshot this for your notes."

**Learner task.** Dispatch promote.yml with qa_ref set to a ticket branch and
capture the summary. Deliverable: `promotion-run-<yourname>.png` of the
all-green summary.

[Outro: permanent course outro.]

## Resources

- docs/promotion.md (in this repo)
- .github/workflows/promote.yml, .github/workflows/release.yml
- environments/compose.yml (the APP_IMAGE line)
- Reference run: promote run 46315811739 (all green), failed run 46314861959
  (halt proof)
