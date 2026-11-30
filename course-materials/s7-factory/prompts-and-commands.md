# Section 7 — prompts and commands (source for the per-lecture PDFs)

Everything the learner types in Section 7, lecture by lecture. Split this
file at the lecture headings to make each lecture's PDF, matching the
prompts PDFs of Sections 1-5. Replace nothing: every command runs against
the learner's own fork/clone and their own Jira site, exactly as written.

## 7.1 The Stage Ladder

Dispatch a promotion of the released image through all four environments:

```bash
gh workflow run promote.yml \
  -f image='ghcr.io/carexskills/parimi-qa-factory/parimipractice-app@sha256:278edaace74080fb8389ff7fbd5a7bd7aec1b113ba0c8b25dc7fae54c1b9773f' \
  -f qa_ref='main'
gh run watch
```

Read the summary without opening the logs:

```bash
gh run list --workflow=promote.yml --limit 1
gh run view --log-summary
```

## 7.2 The Defect Loop

Dispatch the factory at one ticket:

```bash
gh workflow run factory.yml -f ticket=PP-8
```

Watch the healer stop at its cap (in the agent job log), then read what the
factory wrote back to Jira - the comment, the labels, and the linked Bug if
the cap was hit. The prompts the three agents run from are the course
files `.codex/prompts/planner.md`, `generator.md` and `healer.md`; the
learner task is to read healer.md, not to write a prompt.

## 7.3 Git Review

Find the branch and PR the factory made for a ticket:

```bash
git fetch origin
git branch -r | grep factory/
gh pr list --head factory/PP-8
gh pr view --json title,body,files
```

The review prompt the learner answers (typed as their PR comment, one
line): "The single most important thing I verify before merging is ..."

## 7.4 Reports

The three write-back calls the report job makes (read-only inspection -
the learner runs the first only):

```bash
# the comment on the ticket (read)
curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN_READ" \
  "$JIRA_BASE_URL/rest/api/3/issue/PP-8/comment" | head -40
```

Collect the four-piece evidence set for one run: comment link, label
state, artifact list (`gh run view <id>`), summary screenshot.

## 7.5 Scale

Find every bound - the learner greps, then writes one sentence per bound:

```bash
grep -n 'concurrency' -A3 .github/workflows/factory.yml
grep -n 'timeout-minutes' .github/workflows/factory.yml
grep -n 'agent-running' scripts/*.cjs .github/workflows/*.yml
grep -n 'STALE' -A4 .github/workflows/nightly-drift.yml
```

## 7.6 Maintenance

The model-availability probe - ask the key what it may use:

```bash
curl -s https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY" | grep -o '"id":"[^"]*"'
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

The learner runs the whole sequence from lectures 7.1-7.4 on their own
practice ticket, then files the evidence set from lecture 7.4 and the
review comment from lecture 7.3. Full brief: mini-project-7.md.
