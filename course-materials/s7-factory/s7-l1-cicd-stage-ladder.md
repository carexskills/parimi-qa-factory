# s7-l1 v2.0 - CI/CD: the stage ladder and build-once promotion
# EMPTY-FOLDER BUILD. Every file written on camera, in order. Grounded @f8bb841.

## Assets
- Title card: title-cards/s7-l1-title.png (exists). Close: s7-close.png.
- Reuse stills/logs: failed run 46314861959 (halt proof), green run 46315811739 (hook).
- Cards needed (build like mp7-brief cards): ladder diagram card (one digest box -> 4 env boxes with gates), rule card ("A tag is a name. A digest is the bytes."), halt card (failed stage stops the line).

## Segments

S0 TITLE CARD (4s)

S1 HOOK - still: green promote run 46315811739, all six jobs green.
N01: "This is a finished promotion. One image digest travelled through four environments - preview, int, uat, prod-sim - and Playwright tested it at every stop. In this lesson we build the workflow that did this, starting from an empty folder, and at the end you will run the ladder yourself."

S2 RULE CARD - "Build once. Deploy by digest. Test per stage. Halt on failure."
N02: "The rule has four parts. Build one image - never rebuild per environment. Deploy the same digest everywhere. Test at each stage. And a failed stage stops the line, so a bad build never reaches the next environment. Keep these four in view; every file we write today serves one of them."

S3 EMPTY FOLDER - terminal: mkdir qa-ladder && cd, npm init -y, npm i -D @playwright/test, npx playwright install chromium (speed-ramp the install).
N03: "Empty folder. We initialise a Node project and add Playwright - the same test runner the rest of the section uses. The install takes a moment, so we will let it run." [PAUSE CARD: "Installing Playwright..."] "Done. Now the project needs its scripts: test, test:smoke, and test:readonly - one command per stage of the ladder."

S4 environments/compose.yml - write full 23 lines on camera.
N04: "First file: one Compose definition that every environment shares. The image is not hard-coded - it comes from APP_IMAGE, and that is the whole trick of build-once. Each environment also gets its own port, its own data volume, and a health check, so a stage only starts testing when the app is actually up. The two secrets are marked required: no secret, no start."

S5 environments/preview.env + the family; secrets.example.env.
N05: "Next, one env file per environment - here is preview. Port, volume name, reset policy, seed version. Int, uat and prod-sim are the same file with their own ports and volumes, so we copy and edit. And secrets.example.env lists the two secrets by name with empty values - real values live in GitHub Environments, never in the repo."

S6 scripts/env.sh - write on camera (up/down/reset/status, env-file merge, health wait).
N06: "One script starts and stops any environment: env.sh. It merges the environment's env file with its secrets file, brings the stack up with Compose, then waits for the health check - up to two minutes - before it calls the environment ready. Same command for every stage: up, run tests, down."

S7 First test: tests/smoke/health.spec.ts (@smoke, GET /api/health + home page), written on camera. Proof = REAL Actions evidence (no local docker): logged-out view of the existing preview-stage smoke job, green, on the pinned digest (reference run 46315811739).
N07: "Now the proof. Our first test carries the smoke tag: it calls the health endpoint and loads the home page. And here is that exact stage running for real - preview, smoke tag, green, against the pinned digest. That is what every stage does with the files we are building."

S8 Second test: @readonly version. Explain tag discipline.
N08: "The second test carries the readonly tag - it only reads. Why does that tag exist? Because the last stage, prod-sim, stands in for production, and tests never write to production. Only readonly tests are allowed there. Two tags, two contracts: smoke proves the environment works; readonly proves it without changing it."

S9 .github/workflows/promote.yml part 1 - header, dispatch inputs (image, qa_ref), resolve job.
N09: "Now the workflow. It starts manually - workflow dispatch - with two inputs: the image to promote, and qa_ref, the branch whose tests travel with it. The first job, resolve, turns whatever tag we give it into one immutable digest. Here is the rule from the start of the lesson, in code: a tag is a name someone can point at different bytes later; a digest is the bytes. Every stage below deploys exactly this digest."

S10 promote.yml part 2 - the preview job, the four moves.
N10: "Every stage is the same four moves. Check out the tests at qa_ref. Write that environment's secrets from its GitHub Environment. Start the app with APP_IMAGE set to our pinned digest. Run that stage's tests - preview runs smoke. And whether the tests pass or fail, always stop the stack."

S11 promote.yml part 3 - int/uat/prod-sim copies + needs chain + uat full suite + prod-sim readonly grep.
N11: "Int is the same job with its own environment. Uat runs the full suite - no tag filter. Prod-sim runs only readonly. And the halt is one line: needs. Int needs preview; uat needs int; prod-sim needs uat. A red stage means every later job never starts - later environments never see the build."

S12 promote.yml part 4 - summary job (if: always(), promotion record table).
N12: "The last job always runs, even after a failure, and writes the promotion record: the digest that travelled, and every stage's result, one line each. When a stage is skipped, the record says so - the summary is where you see how far the build got."

S13 COMMIT + PUSH + DISPATCH - live run on course repo.
N13: "Files done. Commit, push, and run it: Actions, promote, Run workflow - image is the released course image, qa_ref is main. Preview takes about two minutes to deploy and smoke, so we pause here." [PAUSE CARD: "Preview stage running..."]

S14 LADDER GREEN - jobs completing; pause at uat.
N14: "Preview green - smoke passed on the real digest. Int green. Uat runs the full suite now, about three minutes." [PAUSE CARD: "Uat running the full suite..."] "Uat green. And prod-sim - only the readonly tag, green. One digest, four environments, tested at every stop."

S15 HALT PROOF - failed run 46314861959 stills: preview red, int/uat/prod-sim grey/skipped, summary.
N15: "And here is the halt, from a real failure. Preview could not pull the image and went red - look at int, uat and prod-sim: skipped, all three. The summary recorded exactly where the line stopped. No half-promoted build, ever."

S16 CLOSE CARD - learner task.
N16: "Your turn. Dispatch the ladder with qa_ref set to your ticket branch and capture the summary page when it is green - that screenshot is your deliverable. Next lesson: what happens when a test fails - the defect loop."
