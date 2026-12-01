# Section 7 setup guide — your own factory, ready for lecture 7.1
# DRAFT v2 (Plus-auth aligned) — for review, not yet shipped

Sections 1-6 built the test project. Section 7 runs the unattended factory
on YOUR accounts: your GitHub fork, your Jira site, your Codex sign-in. Do
these six steps once; every lecture after that just dispatches and reads.

Time: about 30 minutes. Cost: Jira and GitHub are free at this scale. For
the AI agent you have two ways to sign Codex in (step 4): with a ChatGPT
account you already pay for (no additional spend), or with a prepaid
OpenAI API key (a few dollars per factory run).

## Step 1 — Fork the repo and switch on Actions
[unchanged from v1]

## Step 2 — Your Jira site and one practice ticket
[unchanged from v1]

## Step 3 — Two scoped Jira API tokens
[unchanged from v1]

## Step 4 — Sign Codex in: ChatGPT account (recommended) or API key

The factory's agent steps run the Codex CLI. Codex supports two sign-ins;
the workflow (`.github/workflows/factory.yml`, "Authenticate codex" step)
picks ChatGPT-account auth when the `CODEX_AUTH_JSON` secret is set and
falls back to an API key otherwise. Choose ONE.

### Option A — ChatGPT account (Plus or above), recommended

If you already have a ChatGPT Plus subscription, this path adds no
spend: Codex usage is included in the subscription within its rate
limits. (It is not free for everyone — a student without Plus should
use option B or get Plus; do not present it as free.)

1. On your own machine, install the Codex CLI and sign in with your
   ChatGPT account:

```bash
npm install -g @openai/codex
codex login   # opens the browser; choose "Sign in with ChatGPT"
```

2. The sign-in writes a session file at `~/.codex/auth.json`. Put its
   exact contents in a repo secret named `CODEX_AUTH_JSON`.
   IMPORTANT: only do this in a PRIVATE fork. auth.json is a live
   session credential — anyone who can read your repo's secrets or
   Actions logs could use your ChatGPT account.
3. Codex refreshes that session as it runs. The workflow stores the
   refreshed session back into the secret so the next run starts fresh
   (the official advanced pattern for ChatGPT-account auth in CI). For
   that one write it needs a PAT: create a classic PAT with the `repo`
   scope and save it as secret `CODEX_AUTH_PAT`.
4. Set the repo variable `CODEX_MODEL` to a model your ChatGPT sign-in
   actually serves. Never guess the model name: run one job and read the
   model from its log, or check what your plan offers. The course's own
   Plus account was served `gpt-6.2-sol` — codex-named API models such
   as `gpt-5.3-codex` are REJECTED under ChatGPT-account auth.

### Option B — OpenAI API key (pay per run)

1. Create an OpenAI API key in a project of its own.
2. Set a monthly spend limit on that project (the runbook's first budget
   rule). One factory ticket run costs roughly $2-5 on `gpt-5.3-codex`.
3. Ask the key which models it may use — never guess:

```bash
curl -s https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY" | grep -o '"id":"[^"]*"'
```

Pick a codex-family model from the list. The course key uses
`gpt-5.3-codex`.
4. Save the key as repo secret `OPENAI_API_KEY` and set the repo
   variable `CODEX_MODEL` to the model you picked. Do NOT set
   `CODEX_AUTH_JSON` with this option (it takes precedence).

## Step 5 — Repo secrets and one repo variable

In your fork: **Settings -> Secrets and variables -> Actions.**

Secrets (New repository secret):

| Name | Value |
|---|---|
| `CODEX_AUTH_JSON` | contents of ~/.codex/auth.json (option A only) |
| `CODEX_AUTH_PAT` | classic PAT, repo scope (option A only) |
| `OPENAI_API_KEY` | the key from step 4 (option B only) |
| `JIRA_EMAIL` | your Atlassian account email |
| `JIRA_BASE_URL` | `https://api.atlassian.com/ex/jira/<cloudId>` |
| `JIRA_API_TOKEN_READ` | the READ token |
| `JIRA_API_TOKEN_WRITE` | the WRITE token |
| `JWT_SECRET` | `parimipractice-training-secret-change-me` (training default) |
| `PARIMIPRACTICE_TOTP_SECRET` | `PARIMIPRACTICETOTPDEMO22` (published training value) |

Variables (Variables tab): `CODEX_MODEL` = the model from step 4.

[same training-values security note as v1]

## Step 6 — Prove it end to end
[unchanged from v1, plus:] The run ends with a Jira comment, labels and
a pull request. If the pull request is missing and the log shows a
PR-creation warning, your GitHub org forces a read-only GITHUB_TOKEN;
the workflow already falls back to `CODEX_AUTH_PAT` for PR creation, or
enable "Allow GitHub Actions to create and approve pull requests" in
Actions settings.
