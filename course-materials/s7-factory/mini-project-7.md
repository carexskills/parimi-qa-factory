# Mini Project 7 — Run the factory end to end

Brief and acceptance bar for capstone mini project 7 (lecture 7.7). Format
follows the earlier mini projects: a brief, what you may and may not touch,
the acceptance bar, and where the walkthrough lives.

## Brief

Your team lead has one Jira ticket ready for testing and wants it tested by
the factory, not by hand. Take the ticket from "Ready for testing" to a
reviewed pull request and a Jira ticket that shows the result - using only
the machine you built in lectures 7.1 to 7.6.

## What you do

1. Pick your ticket. Any ticket in your Jira project in the status "Ready
   for testing" with none of the agent labels (`agent-running`,
   `agent-failed`, `agent-done`), or the course practice ticket PP-8.
2. Dispatch the factory workflow at it (`gh workflow run factory.yml -f
   ticket=<id>`) and watch intake claim it: the `agent-running` label
   appears and no second run can take the same ticket.
3. Follow the agent job: the plan file appears first, then the generated
   tests. Note how many heal rounds the suite needed, if any.
4. When the run ends, read the pull request the factory opened. Pay
   attention to the healed-tests list - those are claims that a failure
   was the test's fault.
5. Read the Jira ticket: the comment, the labels, the run link.
6. Merge the PR only if your review is honestly satisfied, or leave a
   review comment saying what you need changed.

## What you may not touch

- No hand edits to generated tests. If a test is wrong, change the spec,
  the rules or the prompt files and let the generator regenerate (the
  Section 6 rule still applies).
- No merging with a red check, and no raising the healer cap to get green.

## Acceptance bar

You pass when all four are true:

1. The ticket shows the factory's comment with the run link, and its
   labels reflect the outcome (`agent-done`, or `agent-failed` with a
   linked Bug ticket).
2. The pull request is merged by you, with your review comment naming the
   single most important thing you verified.
3. The run's artifacts - `agent-evidence` and `run-manifest` (lecture
   7.4) - are downloaded and kept.
4. A second dispatch for the same ticket while the first was running stayed
   pending behind it and did not run in parallel - you can explain which
   bound held it (the concurrency group).

## Walkthrough

The solution walkthrough records a real run on PP-8: dispatch, claim,
plan, generate, heal (capped), PR, write-back, review, merge. If your run
fails for an environment reason instead, the runbook symptom table is part
of the exercise - repair it by the book and continue, exactly as lecture
7.6 practises.
