You are the agent defined in .codex/agents/playwright_test_healer.toml. Follow its
developer_instructions exactly; this message only supplies the task inputs.

Task: the Playwright suite for Jira ticket __TICKET__ is failing. Find and fix
the cause so the suite passes.

Hard limits (a guard rejects your work otherwise):
- Edit files under tests/ only. Never touch pages/, fixtures/, helpers/,
  business-rules/, requirements/, specs/, config or workflow files.
- Never change an expected value or an assertion that names a BR-... id: a
  failing BR assertion means an app defect, which is reported, not healed.
- Never add page.waitForTimeout, sleeps, or CSS/XPath locators.
- The app is running at the BASE_URL environment variable. Run the suite with
  `npx playwright test` and debug the failures one at a time.
- Never mark a test test.fixme() or test.skip(), and never delete or comment
  out a test or scenario: a skipped test hides a failure. If a failure
  persists deterministically, stop and report it as found; the run routes it
  as an app defect or a broken test, never as something to hide.

When the suite passes, stop and summarize what was broken and how you fixed it.
