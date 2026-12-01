// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-03.
import { appointmentSession, providerSlots, test, expect } from '../../fixtures/booking-patient.js';
import { PatientBooking, provider } from '../../pages/PatientBooking.js';
import { futureSlotDate } from './future-slot-date.js';

test.describe('Patient booking and cancellation', () => {
  test('Cancel a future visit without a fee and reopen its slot', async ({ page, newSilverPatient }, testInfo) => {
    const booking = new PatientBooking(page);
    const date = futureSlotDate(1, testInfo.repeatEachIndex);
    const balance = page.getByTestId('balance-due');
    const charges = page.getByRole('table').getByRole('row').filter({ has: page.getByRole('cell') });

    // 1. Sign in, create a future visit, and record its existing billing statements.
    await newSilverPatient(page);
    const session = await appointmentSession(page, provider);
    const { headers } = session;
    const slot = (await providerSlots(page, session, date)).find(({ available }) => available);
    if (!slot) throw new Error('No open slot for the future visit fixture');
    const { start, label: time } = slot;
    const arrange = await booking.submitSlot(session, start);
    if (arrange.status() !== 201) throw new Error(`Future visit arrangement returned HTTP ${arrange.status()}`);
    const { id } = await arrange.json() as { id: string };
    try {
      const row = booking.row(date, time);
      await page.getByRole('link', { name: 'Billing' }).click();
      await expect(balance).toBeVisible();
      const previousBalance = await balance.innerText();
      const previousCharges = await charges.allTextContents();

      // 2. Accept cancellation for the matching appointment and verify billing did not change.
      await booking.appointments();
      await booking.cancel(row);
      const list = await page.request.get('/api/appointments', { headers });
      expect(list.ok()).toBe(true);
      const { items } = await list.json() as { items: { id: string; status: string }[] };
      expect(items.find((appointment) => appointment.id === id)?.status).toBe('cancelled');
      await page.getByRole('link', { name: 'Billing' }).click();
      await expect(balance).toBeVisible();
      await expect(balance).toHaveText(previousBalance);
      await expect(charges).toHaveText(previousCharges);

      // 3. Reopen the provider calendar and verify the original slot is available.
      await booking.open();
      await booking.selectDay(date);
      const reopened = booking.times.getByRole('button', { name: time, exact: true });
      await expect(reopened).toBeVisible();
      await expect(reopened).toBeEnabled();
    } finally {
      await booking.cleanUp();
    }
  });
});
