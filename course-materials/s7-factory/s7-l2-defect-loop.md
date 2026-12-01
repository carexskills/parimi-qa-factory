# 7.2 The Planner → Generator → Healer defect loop (script)

> [0:00-0:10] (Jira PP-101 with the factory's defect comment, the linked Bug PP-10, and the story's labels)
> "This bug report was written by no human. An agent tested this story, refused to heal a real defect, hit its stop rule, and filed the bug itself. Today you learn the loop that makes that decision - and its most important rule: when to stop healing."
> [HIGHLIGHT: the linked Bug PP-10 and the label history: agent-failed -> agent-done.]

> [0:10-0:35] (the planner prompt on screen)
> "The planner reads the Jira ticket and writes one requirement file. One ticket becomes one testable requirement, with business rules named explicitly."
> [HIGHLIGHT: the prompt's output contract: requirements/<ticket>.md.]

> [0:35-1:00] (the generator prompt)
> "The generator turns that requirement into executable Playwright specs, derived from the requirement and the business rules. No guessing, no orphan tests."
> [HIGHLIGHT: the prompt's derivation rule.]

> [1:00-1:25] (the healer prompt)
> "And the healer fixes failing tests with hard limits: tests only, never the app, never the assertion that catches a real bug."
> [HIGHLIGHT: the healer's forbidden zones.]

> [1:25-1:50] (a healer run page)
> "The healer does not loop forever. After a bounded number of rounds the run stops and reports instead of guessing. The bug you saw at the start is exactly that path: the suite failed on a real app defect, the healer refused to touch the business-rule assertion, the run went red, and the factory filed the bug. The app was then fixed - and the next run went green."
> [HIGHLIGHT: the healer rounds in the run log: run 46618077052 red, then run 46628160586 green after the app fix.]

> [1:50-2:15] (the jira-writeback defect path)
> "On failure, the write-back does not pretend success. It files or updates the bug, labels the story agent-failed, and attaches the evidence."
> [HIGHLIGHT: the defect branch of scripts/jira-writeback.cjs.]

> [2:15-3:00] (live: dispatch the factory at PP-101; intake claims it; pause during the agent job)
> "Now watch the whole loop on a real ticket. I dispatch the factory... the intake claims the story... and the agent is now planning, generating, and healing."
> [HIGHLIGHT: the intake comment on PP-101.]
> [PAUSE during the agent job. Resume when the suite result is in.]

> [3:00-end] (the report job's write-back lines)
> "Your turn: write your own healer rules file. The three change types the healer may never make are in your answer. The next lesson goes deeper into the healer itself."
> [HIGHLIGHT: the run's write-back lines in the log.]

## Learner task
Write `healer-rules-<name>.md` listing the three change types the healer may never make.

## How this lesson was assembled
| Segment | Shot | Clip |
| --- | --- | --- |
| Opening | Jira PP-101 + linked Bug PP-10 | jira.mov |
| Planner prompt | .codex/prompts/planner.md | planner.mov |
| Generator prompt | .codex/prompts/generator.md | generator.mov |
| Healer prompt | .codex/prompts/healer.md | healer.mov |
| Healer cap | runs 46618077052 (red, filed PP-10) and 46628160586 (green after the app fix) | cap.mov |
| Jira write-back defect path | scripts/jira-writeback.cjs | writeback.mov |
| Live dispatch | factory.yml dispatch at PP-101 + intake claim | live.mov |
| Close | the run's write-back lines | close.mov |
