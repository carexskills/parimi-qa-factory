# s7-l2 — The defect loop: planner, generator, healer

## Slides

**Slide 1 — Title.** "The defect loop: planner, generator, healer." Navy/gold, SIA.

**Slide 2 — The loop (only theory slide).** Three agents, one ticket:
planner drafts the test plan (read-only), generator writes the tests
(workspace-write), the suite runs, and the healer fixes ONLY broken tests -
at most 3 rounds. Still red after 3? It is an app defect or a human problem:
the factory writes a Bug ticket and stops. [Diagram: ticket -> plan -> tests
-> run -> (heal x3) -> done | defect.]

**Slide 3 — Close.** Learner task + next lesson.

## Video plan

- Opening: a Jira ticket with the factory's defect comment on it (finished
  product), then build the loop that wrote it.
- One long pause: the agent job runs planner + generator (several minutes).
  Narrate, stop recording, resume when the plan file exists.
- Mask: nothing secret on screen, but keep the secrets page out of frame
  if Settings is opened (CODEX_AUTH_JSON/CODEX_AUTH_PAT or OPENAI_API_KEY).
- Deliverable for Resources: the healed-tests list from a real run (text
  file), plus `.codex/prompts/healer.md`.

## Script

[SCREEN: Jira PP-8 with the factory's comment and labels.]
"This comment was written by no human. The factory tested a ticket, decided
what broke, and reported it here with labels. [HIGHLIGHT: the label
agent-failed -> agent-done transition.] Today you learn the loop that makes
that decision - and its most important rule: when to stop healing."

[SCREEN: .codex/prompts/planner.md.]
"Three agents share one ticket. The planner reads the acceptance criteria
and drafts a plan - read-only, it cannot touch code. [ZOOM: the sandbox
line in factory.yml: -s read-only.] Least privilege per agent, same as
people."

[SCREEN: .codex/prompts/generator.md, then the generator step.]
"The generator gets the plan and writes real Playwright tests with
workspace-write. Why does the generator use the Playwright test MCP server?
[HIGHLIGHT: .codex/config.toml.] So tests come out runnable, not plausible."

[SCREEN: the healer step in factory.yml, the loop counter.]
"Now the rule that keeps this honest. The healer may fix a broken TEST -
never the app, never the assertion that catches a real bug - and only three
times. [ZOOM: the round counter and the cap of 3.] Predict: why three and
not ten?" [PAUSE 5s.] "Because a fourth heal means the suite is telling you
something. A factory that heals forever hides defects."

[SCREEN: scripts/jira-writeback.cjs, the defect path.]
"When the cap is hit, this writes a Bug ticket with the failing BR-ID and
links the run. The ticket leaves the agent queue - [HIGHLIGHT: the
agent-failed label] - and a human takes over. The machine escalates; it does
not negotiate."

[SCREEN: dispatch factory.yml for PP-8 live.]
"Watch it happen." [Narrate: intake claims the ticket, adds agent-running.]
[STOP RECORDING for the agent job. Resume when the plan file appears in the
log.] "The plan exists. Generator next." [STOP RECORDING; resume at the
suite result.]

[SCREEN: the report job log, the JSON write-back lines.]
"Comment, label, status. [HIGHLIGHT: {\"labelled\": ...} line.] Every run
ends in evidence a reviewer can open."

**Learner task.** Read `.codex/prompts/healer.md` and answer in one
paragraph: which three change types is the healer forbidden from making, and
why does each protect defect detection? Deliverable:
`healer-rules-<yourname>.md`.

[Outro.]

## Resources

- .codex/prompts/planner.md, generator.md, healer.md
- .codex/config.toml (Playwright test MCP)
- scripts/jira-writeback.cjs (comment/label/defect commands)
- docs/codex-in-ci.md (login, model availability, budgets)
- Reference: factory runs 46315373074 (quota wall - what a hard stop looks
  like), 46313223989 (auth failure)
