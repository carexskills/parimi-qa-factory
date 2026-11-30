# Section 7 setup guide — your own factory, ready for lecture 7.1

Sections 1-6 built the test project. Section 7 runs the unattended factory
on YOUR accounts: your GitHub fork, your Jira site, your OpenAI key. Do
these six steps once; every lecture after that just dispatches and reads.

Time: about 30 minutes. Cost: Jira and GitHub are free at this scale; the
OpenAI key needs a small paid balance (one factory run costs roughly
$2-5; set the monthly cap in step 4).

## Step 1 — Fork the repo and switch on Actions

1. Open `https://github.com/carexskills/parimi-qa-factory` and click
   **Fork** (keep the name, or rename - both work).
2. In your fork, open **Actions**. GitHub disables workflows on forks:
   click "I understand my workflows, go ahead and enable them".
3. Clone your fork and fetch the lesson tags:

```bash
git clone https://github.com/<you>/parimi-qa-factory.git
cd parimi-qa-factory
git fetch --tags
```

Verify: the Actions tab lists `factory.yml`, `promote.yml`,
`release.yml`, `env-check.yml`, `nightly-drift.yml`, `keepalive.yml`.

## Step 2 — Your Jira site and one practice ticket

1. Create a free Jira site (up to 10 users) at atlassian.com.
2. Configure the project per `docs/jira-setup.md` (statuses, issue
   types, fields). The free tier covers everything the factory uses.
3. Create one ticket, label it `qa-agent`, put it in the status
   "Ready for testing". Any short, testable acceptance criteria work -
   the course practice ticket PP-8 is the model.

Verify: you can open the ticket and see the `qa-agent` label.

## Step 3 — Two scoped Jira API tokens

Full background: `docs/jira-api-tokens.md`. Short version:

1. Go to `id.atlassian.com/manage-profile` -> Security -> "Create API
   token with scopes". Create token **READ** with scope `read:jira-work`.
2. Create token **WRITE** with scopes `read:jira-work` AND
   `write:jira-work` (the write token needs read too - it reads the
   available transitions).
3. Set the expiry field to one year and record the date. Rotation is a
   lecture 7.6 exercise.
4. Find your cloud id:
   `https://<yoursite>.atlassian.net/_edge/tenant_info`.
5. Your Jira base URL is the GATEWAY, not the site:
   `https://api.atlassian.com/ex/jira/<cloudId>`. Using the site URL
   with a scoped token returns 404 "issue does not exist" - the classic
   mistake from lecture 7.6.

Verify (replace the values):

```bash
curl -s -u "<you@email>:<READ_TOKEN>" \
  "https://api.atlassian.com/ex/jira/<cloudId>/rest/api/3/issue/<TICKET>" | head -5
```

The ticket JSON comes back. A 404 here means the base URL, not the ticket.

## Step 4 — OpenAI key with a spend cap

1. Create an OpenAI API key in a project of its own.
2. Set a monthly spend limit on that project (the runbook's first budget
   rule). One factory ticket run costs roughly $2-5 on `gpt-5.3-codex`.
3. Ask the key which models it may use - never guess:

```bash
curl -s https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY" | grep -o '"id":"[^"]*"'
```

Pick a codex-family model from the list. The course key uses
`gpt-5.3-codex`.

## Step 5 — Repo secrets and one repo variable

In your fork: **Settings -> Secrets and variables -> Actions.**

Secrets (New repository secret):

| Name | Value |
|---|---|
| `OPENAI_API_KEY` | the key from step 4 |
| `JIRA_EMAIL` | your Atlassian account email |
| `JIRA_BASE_URL` | `https://api.atlassian.com/ex/jira/<cloudId>` |
| `JIRA_API_TOKEN_READ` | the READ token |
| `JIRA_API_TOKEN_WRITE` | the WRITE token |
| `JWT_SECRET` | `parimipractice-training-secret-change-me` (training default) |
| `PARIMIPRACTICE_TOTP_SECRET` | `PARIMIPRACTICETOTPDEMO22` (published training value) |

Variables (Variables tab): `CODEX_MODEL` = the codex model from step 4.

The last two are demo values for the fictional ParimiPractice training
app, public on purpose - see the repo README's security note. Never use
them anywhere real.

## Step 6 — Prove it end to end

```bash
gh workflow run factory.yml -f ticket=<TICKET>
gh run watch
```

Watch intake claim your ticket: the `agent-running` label appears, the
agent job runs planner -> generator -> (healer), and the run ends with a
Jira comment, labels and a pull request. That is the machine lecture
7.2 walks through.

If anything stalls, `docs/runbook.md` has the symptom table - the
failure playbook is the lecture 7.6 material, and it works on your fork
exactly as written.

You are ready for lecture 7.1.
