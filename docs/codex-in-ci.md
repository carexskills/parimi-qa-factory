# Codex in CI

How the factory runs codex unattended in GitHub Actions, and the two setup
failures that are easy to hit.

## Authenticate explicitly

Setting `OPENAI_API_KEY` as a step env var is NOT enough: codex 0.172 does not
attach it to requests, and every call fails with
`401 Unauthorized: Missing bearer or basic authentication in header`.
Authenticate once per job before any `codex exec`:

```yaml
- name: Authenticate codex
  env:
    OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
  run: printenv OPENAI_API_KEY | codex login --with-api-key
```

You can tell the two failure modes apart in the log: "Missing bearer" means
no login; "Incorrect API key provided" means the key itself is wrong.

## Pin a model the key can actually use

Keys differ in which models they can access. `codex exec -m <model>` fails
with "The model ... does not exist or you do not have access to it" when the
key lacks the model. List what a key can use:

```bash
curl -s https://api.openai.com/v1/models -H "Authorization: Bearer $OPENAI_API_KEY" | jq -r '.data[].id'
```

The factory reads the model from the `CODEX_MODEL` repo variable so the
lesson can change it without a commit. The course key's codex model is
`gpt-5.3-codex`.

## The exec shape the factory uses

```
codex exec --trust --ephemeral --skip-git-repo-check -s read-only \
  -m "$MODEL" -c model_reasoning_effort='"low"' -o plan-last.md "$(cat prompt.md)"
```

- `-s read-only` for the planner, `-s workspace-write` for generator and
  healer.
- `--ephemeral` keeps no session history between steps; each step is
  independent and cheap.
- `-c key=value` applies TOML config overrides; reasoning effort stays low
  for the planner because it only drafts a plan.
- MCP servers (the Playwright test MCP) live in the repo's
  `.codex/config.toml`; agent TOML files do not override the parent's MCP
  config.

## Budgets

Per-step `timeout-minutes` in the workflow, low reasoning effort where it is
enough, and a hard cap of 3 healer rounds per run. A ticket that is still red
after 3 heals is reported as an app defect or a test problem for a human -
never healed forever.
