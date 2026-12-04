# s7-l5 — Scale: budgets, concurrency and locks (v3.0, hands-on rebuild)

v3.0 rules (Sam 2026-12-03 16:44): short LIVE preview first; every step built live;
students only paste prompts; minimal slides; instructor never types file contents.
Scope per v2.0 (course-materials/s7-factory/s7-l5-scale.md + prompts-and-commands
7.5 "Scale"): four bounds (concurrency group, timeouts, label lock, 2h lock expiry),
model budget + healer cap, the loud money failure (quota run 46315373074).
Keepalive/scheduler-best-effort beat stays OUT of v3.0 (not in the learner steps;
same trim pattern as 7.4 dropping drift-check).

## Slides (cards only, like 7.4 v3.0)

- Title card: "Section 7 · Lecture 7.5 — Scale: budgets, concurrency and locks" (SIA navy/gold).
- Rule card: "Unattended does not mean unbounded."
- Close card: "YOUR TURN — Find the four bounds. Name the failure each one prevents."

## Narration (N01–N10)

N01 (preview, two runs + locked ticket): Watch two factory runs asked to work the same ticket. One runs. The other waits its turn — not broken, queued. And the ticket itself wears a label that says: taken. That queue and that label are two of the four bounds that keep an unattended factory safe, and by the end of this lesson you will have built them yourself — from an empty folder, with two prompts.

N02 (setup terminal): Start with nothing. Make a new folder, s7-scale, and step into it. Check Node is here. One folder, Node, an editor — that is the whole workbench.

N03 (env vars, masked): The lock talks to Jira, so it needs the same three secrets from the environment: the site, the account, the API token. The token never appears in a file — the environment carries it.

N04 (Prompt A, codex working): First file: lock dot m j s, and Codex writes it. The prompt asks for three commands — lock, unlock, check. Lock adds the label agent-running, but only if no fresh lock is there; a lock older than two hours counts as abandoned and may be taken. Every command prints a one-line JSON receipt. Paste it, and watch.

N05 (review lock.mjs): Read what you got. The lock command lists the labels first. If agent-running is present, it finds the run-started comment and reads its age. Younger than two hours: refused. Older: the lock is stale, and a crashed run cannot hold the ticket forever. That one comparison is the whole crash-recovery plan.

N06 (run lock twice, ticket shows label): Run it. There is the receipt — locked. Refresh the ticket: the label is really there. Now run the same command again. Refused. The second run did not fail; the bound held. That is the difference between an error and a guard.

N07 (Prompt B, factory-mini.yml): Second file: the workflow, so GitHub itself enforces the queue. A manual trigger with one input — the ticket. One line does the magic: a concurrency group built from the ticket, with cancel-in-progress false. Two dispatches for the same ticket can never run side by side; the second waits. Codex writes it.

N08 (grep tour real factory + quota failure): Your mini factory has two bounds. The real one has four, and you can find each with one grep. The concurrency group on the ticket. A timeout on every job — and a smaller one inside the agent steps. The label, added at claim, removed by the report job. And the two-hour expiry. The fourth bound is money: a model whitelist and a budget per run, and the healer cap from lesson two is a budget too — three paid repairs, then escalation. When the provider said no, mid-course, the run failed loud at the first agent, reason in the log, ticket intact. That is the correct shape of a money failure.

N09 (predict, ticket with stale lock): Predict: a run crashes halfway and never removes its label. Who frees the ticket? [PAUSE 5s] Nobody — and that is the point. Two hours pass, the lock counts as abandoned, and the next scheduled poll takes the ticket back. Crash recovery is a schedule, not an incident.

N10 (rule card + close): The rule one last time: unattended does not mean unbounded. One run per ticket, a queue for duplicates, a lock that expires, a budget that fails loud. Now find the four bounds in your own factory and write the sentence that names each one's failure.

## Learner task (close card + description)

Find the four bounds in the workflows with grep (concurrency group,
timeout-minutes, agent-running, LOCK_MS) and write one sentence per bound
naming the failure it prevents. Deliverable: bounds-<yourname>.md (four sentences).

## Shot list (takes to film)

- T1-setup: terminal, mkdir s7-scale && cd, node --version. ~15s.
- T2-env: terminal, three export NAMES visible, values masked. ~15s.
- T3-codexAB: VS Code + codex TUI session: paste PROMPT-A (lock.mjs), working
  beat, review tour; paste PROMPT-B (factory-mini.yml), working beat. One session
  like 7.4 T4-T5-T8. ~150s raw.
- T4-run-lock: terminal: lock <ticket> -> receipt locked; second run -> refused
  receipt; Chrome refresh of the fresh lesson ticket shows agent-running. ~30s.
- T5-two-dispatch: commit factory-mini.yml + lock.mjs, dispatch twice for the
  same ticket; Actions list shows one running + one queued; ticket label visible.
  DOUBLES as the N01 preview footage (cut to front in the EDL). ~40s.
- T6-grep-tour: terminal on the real repo: the four greps from
  prompts-and-commands 7.5 (concurrency, timeout-minutes, agent-running,
  LOCK_MS) + jira-intake.cjs LOCK_MS context. ~45s.
- T7-quota-run: logged-out/guest Chrome on run 46315373074 (identity relabel via
  addInitScript), failed-loud log line + ticket intact. ~25s.
- Cards: title/rule/close PNG builds.

## Filming-time decisions / grounding

- Lesson ticket: FRESH at filming time (no intake labels), like PP-15 in 7.4.
- factory-mini.yml home: commit to the course repo carexskills/parimi-qa-factory
  as a teaching artifact (v2 reference files live in wip/l5-media/reference/;
  the v2 demo ran somewhere with real Actions). Confirm repo choice with parent
  before pushing; alternative is a throwaway mirror repo.
- Dispatch needs the workflow on the default branch first (GitHub only lists
  dispatchable workflows present on default).
- Two real dispatches = real Actions minutes; trivial spend, queued run can be
  cancelled after filming (cancel-in-progress false means the queued one starts
  after; cancel it once footage is captured).
- Codex CLI: ~/qa/tools/codex (0.173.0), CODEX_HOME=~/qa/codex-home, ChatGPT
  login via device-auth (reachparimi), restored 2026-12-04 05:01.
- Masking: token values never on screen; DOM relabel sbparimi -> Factory Bot only.
