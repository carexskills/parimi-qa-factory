// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-03.
import { appointmentSession, test, expect } from '../../fixtures/booking-patient.js';
import { formatDate } from '../../helpers/dates.js';
import { PatientBooking, provider } from '../../pages/PatientBooking.js';
import { futureSlotDate } from './future-slot-date.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('PP-4 test plan — Patient books a visit and sees the copay', () => {
  test('Cancel a future visit without a fee and reopen its slot', async ({ page, newSilverPatient }, testInfo) => {
    const booking = new PatientBooking(page);
    const date = futureSlotDate(1, testInfo.repeatEachIndex);
    const balance = page.getByTestId('balance-due');
    const charges = page.getByRole('table').getByRole('row').filter({ has: page.getByRole('cell') });

    // 1. Sign in, create a future visit, and record its existing billing statements.
    await newSilverPatient(page);
    const { headers, providerId } = await appointmentSession(page, provider);
    const availability = await page.request.get(`/api/providers/${providerId}/slots`, {
      headers,
      params: { date: formatDate(date) },
    });
    expect(availability.ok()).toBe(true);
    const { slots } = await availability.json() as {
      slots: { available: boolean; start: string; label: string }[];
    };
    const slot = slots.find(({ available }) => available);
    expect(slot, 'fixture slot is available').toBeDefined();
    const { start, label: time } = slot!;
    const arrange = await page.request.post('/api/appointments', {
      headers,
      data: { providerId, start, type: 'In person', reason: 'General visit' },
    });
    expect(arrange.status()).toBe(201);
    const { id } = await arrange.json() as { id: string };
    let cancelled = false;
    try {
      await booking.appointments();
      const row = booking.row(date, time);
      await expect(row.getByText('booked', { exact: true })).toBeVisible();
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
      cancelled = true;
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
      if (!cancelled) {
        const cleanup = await page.request.patch(`/api/appointments/${id}`, {
          headers,
          data: { status: 'cancelled' },
        });
        expect(cleanup.ok(), 'release the scenario-owned appointment').toBe(true);
      }
    }
  });
});
