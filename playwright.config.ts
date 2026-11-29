import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { defineConfig, devices } from '@playwright/test';

// Load the local .env when present (demo values only; CI injects real configuration).
if (existsSync('.env')) loadEnvFile('.env');

export default defineConfig({
  // Run the repository's Playwright tests from the tests directory.
  testDir: './tests',
  // Use zero retries locally and at most one retry when CI is set.
  retries: process.env.CI ? 1 : 0,
  // Show the test list in the terminal and write an HTML report under reports/.
  reporter: [['list'], ['html', { outputFolder: 'reports', open: 'never' }]],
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
