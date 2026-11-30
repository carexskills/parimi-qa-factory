# Build the factory yourself — promote.yml and factory.yml, step by step

The Section 7 videos show the finished machine running. This guide is how
you BUILD it: two GitHub workflows, written in small increments, each one
verified before the next. Work in your own fork (setup guide:
s7-setup-guide.md). Every excerpt below is the real course code - type it,
do not paste blindly; the comments explain the why.

Prerequisites: setup guide steps 1-6 done (fork, Jira, tokens, secrets,
CODEX_MODEL, one practice ticket).

---

## Part 1 — promote.yml: build once, promote by digest

The rule you are implementing: one immutable image digest travels
preview -> int -> uat -> prod-sim, tests run at every gate, a failed
stage halts the line. Reference: `docs/promotion.md`, lecture 7.1.

### Step 1.1 — The skeleton and the trigger (verify: workflow appears)

Create `.github/workflows/promote.yml` with only the trigger and one
echo job:

```yaml
name: promote
on:
  workflow_dispatch:
    inputs:
      image:
        description: 'Image reference to promote (repo:tag or repo@digest)'
        required: true
        type: string
      qa_ref:
        description: 'QA repo ref whose tests promote alongside'
        required: false
        default: 'main'
        type: string
permissions:
  contents: read
  packages: read
env:
  IMAGE: ${{ inputs.image }}
  QA_REF: ${{ inputs.qa_ref || 'main' }}
jobs:
  resolve:
    runs-on: ubuntu-latest
    steps:
      - run: echo "promoting $IMAGE with tests from $QA_REF"
```

Verify: push, open Actions -> promote -> Run workflow. The echo prints
your inputs. If the Run button is missing, the YAML did not parse -
check the Actions error banner.

### Step 1.2 — Resolve the tag to a digest (verify: digest in the log)

Build-once means deploy-by-digest. Replace the echo with the pin:

```yaml
    outputs:
      digest: ${{ steps.pin.outputs.digest }}
    steps:
      - name: Log in to GHCR
        run: echo "${{ secrets.GITHUB_TOKEN }}" | docker login ghcr.io -u "${{ github.actor }}" --password-stdin
      - name: Pin the digest
        id: pin
        run: |
          set -euo pipefail
          test -n "$IMAGE" || { echo 'no image given' >&2; exit 2; }
          REPO_PART="${IMAGE%%[:@]*}"
          DIGEST=$(docker buildx imagetools inspect "$IMAGE" --format '{{.Manifest.Digest}}')
          echo "digest=$REPO_PART@$DIGEST" >> "$GITHUB_OUTPUT"
```

Verify: run it on the course image
`ghcr.io/carexskills/parimi-qa-factory/parimipractice-app:latest`. The
log shows the sha256 digest. Re-run with a different tag: the digest
must be identical if the tags point at the same bytes.

### Step 1.3 — One stage: preview (verify: app answers, smoke green)

Add the `preview` job. Its shape is the template for every stage:
checkout the QA ref, write that environment's secrets file, deploy the
PINNED digest, test, always stop.

```yaml
  preview:
    needs: resolve
    runs-on: ubuntu-latest
    timeout-minutes: 15
    environment: preview
    steps:
      - uses: actions/checkout@v4
        with: { ref: ${{ env.QA_REF }} }
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - name: Log in to GHCR
        run: echo "${{ secrets.GITHUB_TOKEN }}" | docker login ghcr.io -u "${{ github.actor }}" --password-stdin
      - name: Write environment secrets
        run: |
          printf 'JWT_SECRET=%s\nPARIMIPRACTICE_TOTP_SECRET=%s\n' \
            "${{ secrets.JWT_SECRET }}" "${{ secrets.PARIMIPRACTICE_TOTP_SECRET }}" \
            > environments/preview.secrets.env
          chmod 600 environments/preview.secrets.env
      - name: Deploy the pinned digest to preview
        run: APP_IMAGE="${{ needs.resolve.outputs.digest }}" bash scripts/env.sh up preview
      - name: Smoke tests
        run: |
          PORT=$(sed -n 's/^HOST_PORT=//p' environments/preview.env)
          BASE_URL="http://127.0.0.1:${PORT}" npx playwright test --grep @smoke --workers=2
      - name: Stop preview
        if: always()
        run: bash scripts/env.sh down preview
```

Three decisions to notice: `needs: resolve` gives you the digest;
`APP_IMAGE=...` is the only thing that decides what runs, so the digest
is what ships; `if: always()` on the stop step means a red suite never
leaves an environment running.

Verify: run the workflow. The preview job is green and the log shows
the smoke tests passing against the pinned digest.

### Step 1.4 — The other three stages (verify: four greens in a row)

Copy preview three times: `int` (smoke again), `uat` (the FULL suite,
timeout 20), `prod-sim` (`--grep @readonly` only - tests never write in
production). Chain them: `needs: [resolve, preview]`, then
`needs: [resolve, int]`, then `needs: [resolve, uat]`.

The chain IS the halt: a failed stage fails its `needs`, and every
later stage is skipped. No environment ever sees a build its earlier
gate rejected.

Verify: one full run, four green stages. Then break it on purpose:
dispatch a nonexistent image tag. Resolve or preview fails, and int,
uat, prod-sim show as skipped. That skipped column is the safety
property - screenshot it.

### Step 1.5 — The summary job (verify: the promotion record)

```yaml
  summary:
    needs: [resolve, preview, int, uat, prod-sim]
    if: always()
    runs-on: ubuntu-latest
    steps:
      - name: Promotion record
        run: |
          {
            echo "## Promotion of \`${{ needs.resolve.outputs.digest }}\`"
            echo "| Stage | Result |"
            echo "|---|---|"
            echo "| preview | ${{ needs.preview.result }} |"
            echo "| int | ${{ needs.int.result }} |"
            echo "| uat | ${{ needs.uat.result }} |"
            echo "| prod-sim | ${{ needs['prod-sim'].result }} |"
          } >> "$GITHUB_STEP_SUMMARY"
```

`if: always()` is what makes the record appear on FAILED promotions
too - the record of a halt is evidence, not noise.

Verify: re-run the broken-tag dispatch. The summary table shows the
halted line. Learner checkpoint: your all-green summary from a real
image, saved as a screenshot (this is lecture 7.1's deliverable).

---

## Part 2 — factory.yml: the unattended agent loop

The rule: one Jira ticket goes in, a reviewed test suite comes out, no
human in the loop, and every run is bounded. Reference: lecture 7.2,
`docs/codex-in-ci.md`, `docs/runbook.md`.

### Step 2.1 — Bounds first (verify: no double runs)

Start `.github/workflows/factory.yml` with the bounds, not the agents:

```yaml
name: factory
on:
  workflow_dispatch:
    inputs:
      ticket: { required: false, type: string }
  schedule:
    - cron: '*/30 * * * *'
permissions:
  contents: read
concurrency:
  group: factory-${{ github.event.inputs.ticket || 'poll' }}
  cancel-in-progress: false
```

One ticket per run; a second dispatch for the same ticket queues
instead of racing. The 30-minute poll is how the factory finds work
unattended (GitHub's scheduler is best-effort - the runbook says why
that is fine).

Verify: dispatch twice for the same ticket. The second run waits.

### Step 2.2 — Intake: pick and claim (verify: the label appears)

Two steps, two different tokens - least privilege per step:

```yaml
      - name: Pick a ticket (read token)
        env:
          JIRA_EMAIL: ${{ secrets.JIRA_EMAIL }}
          JIRA_BASE_URL: ${{ secrets.JIRA_BASE_URL }}
          JIRA_API_TOKEN: ${{ secrets.JIRA_API_TOKEN_READ }}
        run: node scripts/jira-intake.cjs poll
      - name: Claim the ticket (write token)
        env:
          JIRA_API_TOKEN: ${{ secrets.JIRA_API_TOKEN_WRITE }}
        run: node scripts/jira-intake.cjs claim "${{ steps.pick.outputs.ticket }}" --run-url "$RUN_URL"
```

The claim writes the `agent-running` label - that label IS the lock.
It expires after 2 hours so a dead run never locks a ticket forever
(the sweeper in nightly-drift.yml reclaims it).

Verify: dispatch with your practice ticket. The ticket shows the label
and the "Factory run started" comment within a minute.

### Step 2.3 — The ticket branch (verify: branch on origin)

The agent never touches main. In the `agent` job:

```yaml
      - name: Create the ticket branch
        run: git checkout -b "factory/$TICKET"
```

One ticket, one branch, named so you can find it from Jira in one
search. Lecture 7.3 is the review of what lands on this branch.

### Step 2.4 — Authenticate codex, then the planner (verify: plan file)

```yaml
      - name: Authenticate codex
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        run: printenv OPENAI_API_KEY | codex login --with-api-key
      - name: Planner (read-only)
        timeout-minutes: 12
        run: |
          codex exec --trust --ephemeral --skip-git-repo-check -s read-only \
            -m "$MODEL" -c model_reasoning_effort='"low"' \
            -o plan-last.md "$(cat .codex/prompts/planner.md)"
```

`MODEL` comes from the `CODEX_MODEL` repo variable - pin a model your
key can actually use, or codex answers 404 (lecture 7.6). The planner
runs `-s read-only`: it can read the ticket and the repo, it cannot
write. Least privilege per agent.

Verify: the agent job log shows `plan-last.md` written; the step
commits it to the ticket branch.

### Step 2.5 — Generator plus static gates (verify: tests committed)

Same exec shape, but `-s workspace-write`, prompt
`.codex/prompts/generator.md`, timeout 25. Then the gates that no model
output skips: `npm run verify`, `npm run phi:scan`, `npm run trace`,
and the flaky check - new tests must pass 3 times in a row
(`scripts/flaky-check.cjs`).

Verify: generated `tests/*.spec.ts` on the ticket branch, gates green.

### Step 2.6 — The healer loop, capped at 3 (verify: cap works)

```yaml
      - name: Test loop with healer (max 3 rounds)
        timeout-minutes: 30
        run: |
          for round in 1 2 3; do
            if npx playwright test --workers=2; then break; fi
            codex exec ... -s workspace-write ... "$(cat .codex/prompts/healer.md)"
          done
```

The healer may repair ONLY broken tests. After three rounds the factory
stops, writes a Bug ticket and escalates - a fourth heal would be
hiding a defect, not fixing a test. A failing assertion that names a
`BR-...` business rule is an app defect by definition and is never
edited.

Verify: the loop runs your suite. If the healer is needed, the PR body
later lists exactly which tests it touched - those are claims to
review, not facts to trust.

### Step 2.7 — Report: push, PR, write-back (verify: the evidence set)

Push the branch, open the PR (`gh pr create`), upload the
`agent-evidence` artifact (Playwright report, traces, plan), then the
report job writes back to Jira with the WRITE token: the comment with
the run link, and `agent-running` swapped for `agent-done` or
`agent-failed`. `scripts/jira-writeback.cjs` holds the calls;
lecture 7.4 walks the four-piece evidence set.

Verify: your ticket shows the comment, the right label, and the run
link. Click through: ticket -> comment -> run -> artifacts -> PR. The
chain holding IS the lesson.

---

## Where to go next

- Break each bound on purpose and watch it hold (lecture 7.5's greps
  find them all: concurrency group, timeouts, the label lock, the model
  budget).
- Run the capstone: mini-project-7.md takes one ticket through the
  whole machine you just built.
- When something stalls: docs/runbook.md, symptom table first.
