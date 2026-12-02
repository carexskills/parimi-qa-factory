# Section 7 — prompts and commands (source for the per-lecture PDFs)

Everything the learner types in Section 7, lecture by lecture. Split this
file at the lecture headings to make each lecture's PDF, matching the
prompts PDFs of Sections 1-5. Replace nothing: every command runs against
the learner's own fork/clone and their own Jira site, exactly as written.

## 7.1 The Stage Ladder

Dispatch a promotion of the released image through all four environments:

```bash
IMAGE='ghcr.io/carexskills/parimi-qa-factory/parimipractice-app'
DIGEST='sha256:05893a0d647070ee6d67628acd0a7d6e3e621ce2ceb19bd4e3e4673589a41ae0'
gh workflow run promote.yml \
  -f image="$IMAGE@$DIGEST" \
  -f qa_ref='main'
gh run watch
```

The digest above is the current released course image (release tag
`sha-32f289a`), proven green against `qa_ref=main` by promote run
46930448412. If a newer promote run is green on the course repo, dispatch
its digest instead; `docs/promotion.md` shows how to find it.

Read the result without digging through logs:

```bash
gh run list --workflow=promote.yml --limit 1
gh run view <run-id>
```

The promotion record (the digest that travelled and every stage's result)
lives in the summary job's log: `gh run view --job <summary-job-id> --log`.

## 7.2 The Defect Loop

Work in your fork, on `main`, with the factory built (checks 0-9 of the build guide green).

### Step 1 - Dispatch the factory at one ticket

```bash
gh workflow run factory.yml -f ticket=PP-8
gh run list --workflow=factory.yml --limit 1
```

Checkpoint: the second command lists one run of `factory` with status `in_progress` or `queued`. Copy its run ID (the last column of that row).

### Step 2 - Watch intake claim the ticket

```bash
gh run watch <run-id>
```

Checkpoint: the first job to finish is `intake`. In Jira, PP-8 now carries the label `agent-running`. If it does not, the intake job did not find the ticket: open the intake log and read the `poll` line before doing anything else.

### Step 3 - Read the three agent prompts

Open `.codex/prompts/planner.md`, `generator.md` and `healer.md`. You do not write them; you read them. Answer in your notes:

1. Which agent is read-only?
2. Which agent may change test files?
3. Which change types does `healer.md` forbid?

Checkpoint: your answer to question 3 names three change types. If you can name fewer, read the healer's "must not" list again.

### Step 4 - Watch the loop stop at its cap

```bash
gh run view <run-id> --log | grep -E 'Healer round|Healer diff guard|status='
```

Checkpoint: each heal attempt prints `Healer round N of 3`. There is never a round 4. When the suite is still red after round 3, the loop stops by itself and `status=` shows a failed state.

### Step 5 - Read what the factory wrote back

In Jira, open PP-8 and find:

1. The comment from the factory, ending with a `Run:` link to this run.
2. The labels: `agent-running` is gone. Exactly one of `agent-done` or `agent-failed` is there.
3. If a business-rule assertion failed: a linked Bug labelled `agent-found`, naming the failing BR-ID.

Checkpoint: the `Run:` link in the comment opens the run you dispatched.

### Deliverable

`healer-rules-<yourname>.md`: one paragraph naming the three change types the healer may not make, and why each one protects defect detection.

Common mistake: raising the healer cap to get a green run. A fourth heal means the suite is telling you something.

## 7.3 Git Review

The factory never pushes to `main`. It pushes a branch named `factory/<ticket>` (lower case) and opens a pull request.

### Step 1 - Find the branch

```bash
git fetch origin
git branch -r | grep factory/
```

Checkpoint: the output contains `origin/factory/pp-8` (or your own ticket key in lower case). No branch means the agent job did not reach its push step: open the run and read the agent job first.

### Step 2 - Find the pull request

```bash
gh pr list --head factory/pp-8
gh pr view factory/pp-8 --json title,body,files
```

Checkpoint: one open PR. The `body` field contains the line `Run:` with a link, and when tests were healed, a line starting `Healed tests (human review needed):`.

### Step 3 - Review the files

```bash
gh pr diff factory/pp-8 --name-only
```

Checkpoint: you can sort every file into one of three groups: intake and plan files, generated tests, healed tests. Healed tests are claims that a failure was the test's fault. Those are the files you read first.

### Step 4 - Check the gates before you judge

```bash
gh pr checks factory/pp-8
```

Checkpoint: you know which checks are green and which are not. Never merge with a red check.

### Step 5 - Leave your review comment (one line)

```bash
gh pr comment factory/pp-8 --body "The single most important thing I verify before merging is <your answer>."
```

Checkpoint: the comment appears on the PR page, and your answer names a specific thing you looked at (for example, which healed test you read and why its edit did not weaken an assertion).

Common mistake: merging because the checks are green without reading the healed-tests list.

## 7.4 Reports

Every run ends in evidence a reviewer can open. You collect four pieces for one run and keep them in `evidence-<ticket>.md`.

Set your read-only credentials in your shell first. Use the values from your ignored local env file, never paste them into a prompt or a file you commit:

```bash
export JIRA_EMAIL=...
export JIRA_BASE_URL=...        # the scoped-token gateway URL, not the site URL
export JIRA_API_TOKEN_READ=...
```

### Piece 1 - The comment link

```bash
curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN_READ" \
  "$JIRA_BASE_URL/rest/api/3/issue/PP-8/comment" | head -40
```

Checkpoint: the JSON contains a `comments` list and one comment whose text ends with a `Run:` link. Note the comment `id` and the link.

### Piece 2 - The label state

```bash
curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN_READ" \
  "$JIRA_BASE_URL/rest/api/3/issue/PP-8?fields=labels"
```

Checkpoint: `agent-running` is absent. `agent-done` or `agent-failed` is present, matching the run outcome.

### Piece 3 - The artifact list

```bash
gh run view <run-id>
```

Checkpoint: the Artifacts section lists `agent-evidence` and `intake`. These are the files behind the comment.

### Piece 4 - The summary screenshot

Open the run page in your browser, scroll to the job graph, and take a screenshot that shows every job with its result.

Checkpoint: the screenshot shows intake, preview, agent, uat, prod-sim and report, each with a status.

### Deliverable

`evidence-<ticket>.md` with the four pieces: the comment link, the label list, the artifact names, and the screenshot file name. You only read from Jira here. The three write calls (comment, label, defect) are made by the report job.

## 7.5 Scale

Three layers keep an unattended factory safe: a concurrency group in CI, a
lock label on the ticket, and the provider's quota as the hard stop. You
build the first two yourself, from an empty folder.

### Step 1 - Start from the 7.4 helper

```bash
mkdir s7-scaling && cd s7-scaling
cp ../s7-reports/writeback.mjs lock.mjs
```

Checkpoint: lock.mjs opens with the same jira() helper you wrote in 7.4 -
same three environment values (JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN),
same Basic header, same loud failure. Source your .env before any run.

### Step 2 - lock: look before you take

Grow lockTicket into lock.mjs: GET the issue's labels first. If
`agent-running` is already there, print a refused receipt and exit non-zero.
If the label is free, PUT the update that adds it and print the locked
receipt with the key.

```bash
node lock.mjs lock PP-14
```

Checkpoint: a refused lock must be loud. In CI a quiet skip looks exactly
like success, so the refusal path ends with a non-zero exit code.

### Step 3 - Prove take, refuse, release

```bash
node lock.mjs lock PP-14    # receipt: {"locked":"PP-14"}
node lock.mjs lock PP-14    # receipt: {"refused":"locked already"}
echo $?                     # 1 - the refusal is loud
node lock.mjs unlock PP-14  # receipt: {"unlocked":"PP-14"}
```

Checkpoint: the agent-running label appears on the ticket after the first
run, the second identical run is refused, and the label is gone after
unlock. Take, refuse, release - the whole life of a lock in three commands.

### Step 4 - Layer one in your own workflow

```bash
mkdir -p ../.github/workflows && touch ../.github/workflows/factory-mini.yml
```

Give factory-mini.yml a manual trigger with a ticket input, then the two
lines that matter:

```yaml
concurrency:
  group: factory-mini-${{ github.event.inputs.ticket }}
  cancel-in-progress: false
```

Checkpoint: every ticket gets its own queue, and a second run for the same
ticket waits instead of killing the run already halfway through. Compare
with the real factory's block (factory.yml lines 25-27): same idea, same
shape, ours is just smaller.

### Layer three you do not build

The provider's own quota is the hard stop - you saw it kill a real run
ninety seconds in. Layers one and two exist so you never meet it.
One ticket, one run.

### Deliverable

`lock.mjs` plus `locks-<yourname>.md` with the three receipt lines pasted
in (locked, refused, unlocked).

Common mistake: letting a refused lock exit 0. In CI that reads as success
and the next stage runs against a ticket someone else holds.

## 7.6 Maintenance

The model-availability probe - ask the auth what it may use:

```bash
# API-key auth: list the models the key may use
curl -s https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY" | grep -o '"id":"[^"]*"'

# ChatGPT-account auth: codex lists the models the account serves
codex models
```

The Jira gateway fix, before and after:

```bash
# wrong (site URL): "issue does not exist"
curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN_READ" \
  "https://skillsinaction-pp.atlassian.net/rest/api/3/issue/PP-8"
# right (scoped-token gateway): the ticket JSON
curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN_READ" \
  "https://api.atlassian.com/ex/jira/<cloudId>/rest/api/3/issue/PP-8"
```

Reset an environment (repeat per environment):

```bash
./scripts/env.sh reset local
./scripts/env.sh status local
```

## 7.7 Mini Project 7

You run the machine from lectures 7.1 to 7.6 on one ticket and file the evidence. Work only through the factory. Do not edit generated tests by hand.

### Step 1 - Pick the ticket

Use a ticket in your Jira project in the status "Ready for testing" with none of the agent labels (`agent-running`, `agent-failed`, `agent-done`), or PP-8.

Checkpoint: the ticket key matches `PP-<number>` (intake rejects any other format).

### Step 2 - Dispatch and watch the claim

```bash
gh workflow run factory.yml -f ticket=<ticket>
gh run list --workflow=factory.yml --limit 1
gh run watch <run-id>
```

Checkpoint: the ticket gets the label `agent-running` and a comment starting "Factory run started".

### Step 3 - Dispatch the same ticket again while the first run is in progress

```bash
gh workflow run factory.yml -f ticket=<ticket>
gh run list --workflow=factory.yml --limit 3
```

Checkpoint: the second run shows `pending` and does not start in parallel. The bound that holds it is the `concurrency` group (lecture 7.5). Note its name in your evidence file.

### Step 4 - Follow the agent job

```bash
gh run view <run-id> --log | grep -E 'Healer round|status='
```

Checkpoint: the plan file `specs/plans/<ticket>-plan.md` exists before the generator step starts. Write down how many heal rounds ran (0 to 3).

### Step 5 - Review the pull request (lecture 7.3)

```bash
gh pr view factory/<ticket-lowercase> --json title,body,files
gh pr checks factory/<ticket-lowercase>
```

Checkpoint: you have read the healed-tests list, if there is one, before judging.

### Step 6 - Read the ticket (lecture 7.4)

Collect the four pieces: comment link, label state, artifact list, summary screenshot.

Checkpoint: labels show `agent-done`, or `agent-failed` with a linked Bug.

### Step 7 - Decide

Merge only if your review is honestly satisfied and no check is red. Otherwise leave a comment saying what you need changed.

```bash
gh pr comment factory/<ticket-lowercase> --body "The single most important thing I verified before merging is <your answer>."
```

### Acceptance bar

1. The ticket shows the factory comment with the run link and labels that match the outcome.
2. Your review comment names the single most important thing you verified.
3. Your evidence file has all four pieces.
4. You can explain which bound held the second dispatch.

If a run fails for an environment reason, use the runbook symptom table, repair it by the book and continue, as in lecture 7.6.

