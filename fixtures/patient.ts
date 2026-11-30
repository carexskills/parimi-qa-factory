import { expect, test as base } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BookingPage } from '../pages/BookingPage.js';
import { SignInPage } from '../pages/SignInPage.js';

type PatientFixtures = {
  signedInSilverPatient: void;
  bookingPage: BookingPage;
};

type MailboxMessage = {
  code: string;
  receivedAt: string;
};

type MailboxResponse = {
  messages: MailboxMessage[];
};

const email = process.env.SILVER_PATIENT_EMAIL ?? 'silver@parimipractice.test';
const password = process.env.SILVER_PATIENT_PASSWORD ?? 'Silver@123';

// Every test in this project signs in the SAME demo patient against the SAME
// training inbox, and the app simulates real delivery delay by future-dating
// each code 1.5-4 s. Two workers signing in at once can therefore see each
// other's codes in the inbox. Serialise the sign-in critical section per
// runner with an atomic directory lock: while one worker signs in, no other
// worker starts, so every fresh inbox code belongs to the one sign-in in
// flight. Real authentication behavior is untouched - the full UI sign-in,
// delivery delay and code verification still happen, just never concurrently.
const LOCK_DIR = path.join(os.tmpdir(), 'parimipractice-shared-signin.lock');
const LOCK_STALE_MS = 120_000;
const LOCK_WAIT_MS = 90_000;

async function acquireSignInLock(): Promise<void> {
  const deadline = Date.now() + LOCK_WAIT_MS;
  for (;;) {
    try {
      fs.mkdirSync(LOCK_DIR); // atomic: exactly one worker wins
      return;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      try {
        const stat = fs.statSync(LOCK_DIR);
        if (Date.now() - stat.mtimeMs > LOCK_STALE_MS) {
          fs.rmSync(LOCK_DIR, { recursive: true, force: true }); // crashed worker
          continue;
        }
      } catch {
        // The lock vanished between checks; retry.
      }
      if (Date.now() > deadline) {
        throw new Error('Timed out waiting for the shared demo-patient sign-in lock.');
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
}

function releaseSignInLock(): void {
  fs.rmSync(LOCK_DIR, { recursive: true, force: true });
}

export const test = base.extend<PatientFixtures>({
  signedInSilverPatient: async ({ page, request, baseURL }, use) => {
    if (!baseURL) {
      throw new Error('Playwright baseURL must be set to read the test inbox.');
    }

    const signInPage = new SignInPage(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Sign in to ParimiPractice' })).toBeVisible();

    await acquireSignInLock();
    let signedIn = false;
    const tried = new Set<string>();
    try {
      const signInStartedAt = Date.now();
      await signInPage.signIn(email, password);

      // The lock guarantees only this sign-in is in flight, so a fresh inbox
      // code is ours. The small loop below only covers the leftover of a
      // crashed earlier attempt, whose future-dated code can still be sitting
      // in the inbox; never take more than 4 of the app's 5 allowed attempts.
      const deadline = Date.now() + 25_000;
      while (!signedIn && Date.now() < deadline) {
        const response = await request.get(
          new URL(`/api/dev/mailbox?email=${encodeURIComponent(email)}`, baseURL).toString(),
        );
        if (!response.ok()) {
          throw new Error(`Test inbox returned ${response.status()}.`);
        }
        const inbox = (await response.json()) as MailboxResponse;
        const fresh = inbox.messages
          .filter((item) => Date.parse(item.receivedAt) > signInStartedAt)
          .map((item) => item.code)
          .filter((code) => !tried.has(code));
        for (const code of fresh) {
          if (tried.size >= 4) break;
          tried.add(code);
          if (await signInPage.tryOneTimeCode(code)) {
            signedIn = true;
            break;
          }
        }
        if (!signedIn && fresh.length === 0) {
          await page.waitForTimeout(500);
        }
      }
    } finally {
      releaseSignInLock();
    }
    if (!signedIn) {
      throw new Error(`None of the ${tried.size} fresh one-time code(s) from the test inbox verified.`);
    }
    await expect(page).toHaveURL(/#\/patient\/home$/, { timeout: 5_000 });
    await use();
  },
  bookingPage: async ({ page }, use) => {
    await use(new BookingPage(page));
  },
});

export { expect };
