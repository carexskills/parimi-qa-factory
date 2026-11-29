# Jira API tokens for the factory

How the factory authenticates to Jira, and the two mistakes that cost real
time when setting it up.

## What the factory uses

Two scoped API tokens created at
`id.atlassian.com/manage-profile` -> Security -> "Create API token with
scopes", both for the Jira app:

| Repo secret | Scopes | Used for |
|---|---|---|
| `JIRA_API_TOKEN_READ` | `read:jira-work` | intake poll and ticket pick |
| `JIRA_API_TOKEN_WRITE` | `read:jira-work` + `write:jira-work` | claim, comment, label, transition |

The write token also needs the read scope: reading the available transitions
of an issue is a read call.

Two more repo secrets complete the set: `JIRA_EMAIL` (the Atlassian account
email) and `JIRA_BASE_URL` (see the gateway rule below).

## The gateway rule (the mistake that returns 404)

Scoped tokens only work through the Atlassian gateway:

```
https://api.atlassian.com/ex/jira/<cloudId>/rest/api/3/...
```

Find the cloud id at `https://<yoursite>.atlassian.net/_edge/tenant_info`.

Calling the site URL (`https://<yoursite>.atlassian.net/rest/api/3/...`) with
a scoped token fails with `404` and the misleading message "Issue does not
exist or you do not have permission to see it" - for every issue, including
issues the account administers. A 404 on every issue after switching to
scoped tokens means the base URL is wrong, not the permissions.

Classic Jira API tokens (the older "Create API token" without scopes) work on
the site URL but carry every permission of the account. Scoped tokens are the
production choice.

## Expiry

Scoped tokens default to 7 days. The wizard's expiry field accepts up to one
year; set it deliberately (the date picker is reliable, typing is not) and
record the date. Rotation: create a new token, update the repo secret, revoke
the old one. The course tokens expire Nov 29, 2027.

## Who the token belongs to

In this course the tokens belong to the site admin account for simplicity.
In production, create a dedicated automation user, limit it to the one Jira
project (no site admin), and issue its tokens there, so a leaked token can
never touch another space.
