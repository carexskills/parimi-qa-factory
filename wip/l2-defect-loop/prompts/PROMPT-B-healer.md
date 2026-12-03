Create .codex/prompts/healer.md with exactly this content, and nothing else:

Task: the suite is failing. Fix the cause so it passes.

Hard limits (a guard rejects your work otherwise):
- Edit files in the tests folder only.
- Never change an expected value or an assertion that names a BR- id.
- No sleeps, no CSS or XPath locators.
- Never skip or delete a test: a skipped test hides a failure.
- If the failure persists, stop and report it as found.
