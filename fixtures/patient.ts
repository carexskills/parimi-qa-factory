import { expect, test as base } from '@playwright/test';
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

export const test = base.extend<PatientFixtures>({
  signedInSilverPatient: async ({ page, request, baseURL }, use) => {
    if (!baseURL) {
      throw new Error('Playwright baseURL must be set to read the test inbox.');
    }

    const signInPage = new SignInPage(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Sign in to ParimiPractice' })).toBeVisible();

    const signInStartedAt = Date.now();
    await signInPage.signIn(email, password);

    // The training app simulates real delivery delay (a code appears in the
    // inbox 1.5-4 s after sign-in), and several tests can sign in the same
    // demo patient at the same time, so the newest code in the shared inbox is
    // not always OURS: a concurrent sign-in's code lands there too. Try each
    // fresh code until one verifies; the app allows 5 attempts per sign-in,
    // so stop at 4 to keep margin.
    const tried = new Set<string>();
    const deadline = Date.now() + 25_000;
    let signedIn = false;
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
