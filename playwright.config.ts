import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { defineConfig, devices, type ReporterDescription } from '@playwright/test';

// Load the local .env when present (demo values only; CI injects real configuration).
if (existsSync('.env')) loadEnvFile('.env');

const reporters: ReporterDescription[] = [
  ['list'],
  ['html', { outputFolder: 'reports', open: 'never' }],
];
if (process.env.PLAYWRIGHT_JSON_REPORT) {
  reporters.push(['json', { outputFile: process.env.PLAYWRIGHT_JSON_REPORT }]);
}

export default defineConfig({
  // Run the repository's Playwright tests from the tests directory.
  testDir: './tests',
  // Use zero retries locally and at most one retry when CI is set.
  retries: process.env.CI ? 1 : 0,
  // The sign-in fixture may try several fresh inbox codes when parallel tests
  // share the demo patient's mailbox, so give tests room beyond the 30s default.
  timeout: 60_000,
  // The app injects up to ~4s of simulated latency on data endpoints; give
  // auto-retrying assertions room beyond the 5s default so specs do not race it.
  expect: { timeout: 15_000 },
  // Show the test list in the terminal and write an HTML report under reports/.
  // CI also asks for a JSON report (PLAYWRIGHT_JSON_REPORT) to classify failures.
  reporter: reporters,
  use: {
    // Read the application URL from BASE_URL, defaulting to the local app.
    // The factory workflow always sets BASE_URL from the matching environments/<env>.env file.
    baseURL: process.env.BASE_URL ?? 'http://127.0.0.1:8096',
    // Pin the browser time zone so a UTC runner and the app never disagree about dates.
    timezoneId: 'America/New_York',
    // Run headed only when HEADED=1; otherwise run headless.
    headless: process.env.HEADED !== '1',
    // Keep a trace only for failed tests.
    trace: 'retain-on-failure',
    // Keep a screenshot only for failed tests.
    screenshot: 'only-on-failure',
    // Keep a video only for failed tests.
    video: 'retain-on-failure',
  },
  // Run exactly one browser project: Chromium.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
