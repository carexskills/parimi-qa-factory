import { expect, test as base, type Page } from '@playwright/test';
import { addDays, formatDate } from '../helpers/dates.js';
import { SignInPage } from '../pages/SignInPage.js';
import { createSyntheticPatient } from './data.js';

type MailboxMessage = { code: string; receivedAt: string };

export async function appointmentSession(page: Page, provider: string) {
  const headers = await page.evaluate(() => ({
    Authorization: 'Bearer ' + localStorage.getItem('parimipractice.token'),
  }));
  const providers = await page.request.get('/api/providers', { headers });
  expect(providers.ok()).toBe(true);
  const { items } = await providers.json() as { items: { id: string; name: string }[] };
  const providerId = items.find(({ name }) => name === provider)?.id;
  expect(providerId, 'fixture provider exists').toBeDefined();
  return { headers, providerId: providerId! };
}

export const test = base.extend<{ newSilverPatient: (page: Page) => Promise<void> }>({
  newSilverPatient: async ({ request }, use) => {
    await use(async (page) => {
      const patient = createSyntheticPatient();
      const password = `Test1-${patient.id}`;
      const signup = await request.post('/api/auth/signup', {
        data: {
          firstName: patient.firstName,
          lastName: patient.lastName,
          email: patient.email,
          password,
          dob: formatDate(addDays(new Date(), -30 * 365)),
          insurer: 'Silver',
          acceptTerms: true,
        },
      });
      expect(signup.status(), 'synthetic patient registration').toBe(201);

      await page.goto('/');
      const signIn = new SignInPage(page);
      const startedAt = Date.now();
      await signIn.signIn(patient.email, password);
      let code: string | undefined;
      await expect.poll(async () => {
        const inbox = await request.get('/api/dev/mailbox', { params: { email: patient.email } });
        if (!inbox.ok()) return false;
        const { messages } = await inbox.json() as { messages: MailboxMessage[] };
        code = messages.find((message) => Date.parse(message.receivedAt) > startedAt)?.code;
        return Boolean(code);
      }, { timeout: 15_000 }).toBe(true);
      await signIn.enterOneTimeCode(code!);
    });
  },
});

export { expect };
