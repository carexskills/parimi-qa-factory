// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-03.
import { randomUUID } from 'node:crypto';
import { appointmentSession, test, expect } from '../../fixtures/booking-patient.js';
import { PatientBooking, provider } from '../../pages/PatientBooking.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('Patient booking and cancellation', () => {
  test('Refuse cancellation after the start', async ({ page, newSilverPatient }) => {
    // 1. Sign in and arrange a booked visit one hour before the current clinic time.
    await newSilverPatient(page);
    const { headers, providerId } = await appointmentSession(page, provider);

    const anHourAgo = Date.now() - 60 * 60_000;
    const clinic = { timeZone: 'America/Los_Angeles' };
    const reason = `PP-4 cancellation cutoff ${randomUUID()}`;
    // Past visits can remain booked between runs. Use a different start on conflict.
    const arrangeVisit = async (minutesEarlier: number) => {
      const past = new Date(anHourAgo - minutesEarlier * 60_000);
      const start = past.toLocaleDateString('en-CA', clinic) + 'T' + past.toLocaleTimeString('en-GB', clinic);
      return page.request.post('/api/appointments', {
        headers,
        data: { providerId, start, type: 'In person', reason },
      });
    };
    let arrange = await arrangeVisit(0);
    for (let minutesEarlier = 1; arrange.status() === 409 && minutesEarlier <= 4; minutesEarlier++) {
      arrange = await arrangeVisit(minutesEarlier);
    }
    if (arrange.status() !== 201) {
      throw new Error(`Past visit arrangement returned HTTP ${arrange.status()}`);
    }
    const appointment = await arrange.json() as { id: string; status: string };
    try {
      if (appointment.status !== 'booked') throw new Error('Past visit must start booked');

      // 2. Inspect Past and attempt cancellation using the same patient's session.
      const booking = new PatientBooking(page);
      await booking.appointments();
      await page.getByRole('tab', { name: 'Past', exact: true }).click();
      const row = page.getByRole('tabpanel').getByRole('row')
        .filter({ hasText: provider })
        .filter({ has: page.getByText(reason, { exact: true }) });
      await expect(row).toBeVisible();
      const refusal = await page.request.patch(`/api/appointments/${appointment.id}`, {
        headers,
        data: { status: 'cancelled' },
      });
      expect.soft(refusal.status(), 'patient cancellation after the visit starts must be refused')
        .toBeGreaterThanOrEqual(400);
      expect.soft(refusal.status()).toBeLessThan(500);

      // 3. Read the appointment list and verify the arranged visit remains booked.
      const list = await page.request.get('/api/appointments', { headers });
      expect(list.ok()).toBe(true);
      const { items: appointments } = await list.json() as {
        items: { id: string; status: string }[];
      };
      expect(appointments.find(({ id }) => id === appointment.id)?.status).toBe('booked');
    } finally {
      await page.request.patch(`/api/appointments/${appointment.id}`, {
        headers,
        data: { status: 'cancelled' },
      });
    }
  });
});
