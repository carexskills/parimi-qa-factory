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
  if (!providers.ok()) throw new Error(`Provider lookup returned HTTP ${providers.status()}`);
  const { items } = await providers.json() as { items: { id: string; name: string }[] };
  const providerId = items.find(({ name }) => name === provider)?.id;
  if (!providerId) throw new Error(`Fixture provider not found: ${provider}`);
  return { headers, providerId };
}

export type AppointmentSession = Awaited<ReturnType<typeof appointmentSession>>;

export async function providerSlots(page: Page, { headers, providerId }: AppointmentSession, date: Date) {
  const response = await page.request.get(`/api/providers/${providerId}/slots`, {
    headers,
    params: { date: formatDate(date) },
  });
  if (!response.ok()) throw new Error(`Slot lookup returned HTTP ${response.status()}`);
  const { slots } = await response.json() as {
    slots: { available: boolean; start: string; label: string }[];
  };
  return slots;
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
      if (signup.status() !== 201) {
        throw new Error(`Synthetic patient registration returned HTTP ${signup.status()}`);
      }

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
