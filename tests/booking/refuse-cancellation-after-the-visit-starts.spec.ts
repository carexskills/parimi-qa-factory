// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-03.
import { appointmentSession, test, expect } from '../../fixtures/booking-patient.js';
import { addDays } from '../../helpers/dates.js';
import { PatientBooking, provider } from '../../pages/PatientBooking.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('Patient booking and cancellation', () => {
  test('Refuse cancellation after the start', async ({ page, newSilverPatient }) => {
    // 1. Sign in and arrange a booked visit one hour before the current clinic time.
    await newSilverPatient(page);
    const { headers, providerId } = await appointmentSession(page, provider);

    const past = addDays(new Date(), -1 / 24);
    const clinic = { timeZone: 'America/Los_Angeles' };
    const start = past.toLocaleDateString('en-CA', clinic) + 'T' + past.toLocaleTimeString('en-GB', clinic);
    const reason = 'PP-4 cancellation cutoff';
    const arrange = await page.request.post('/api/appointments', {
      headers,
      data: { providerId, start, type: 'In person', reason },
    });
    expect(arrange.status(), 'arrange a visit past its start time').toBe(201);
    const appointment = await arrange.json() as { id: string; status: string };
    try {
      expect(appointment.status, 'initial appointment status').toBe('booked');

      // 2. Inspect Past and attempt cancellation if the matching visit offers it.
      const booking = new PatientBooking(page);
      await booking.appointments();
      await page.getByRole('tab', { name: 'Past', exact: true }).click();
      const row = page.getByRole('tabpanel').getByRole('row')
        .filter({ hasText: provider })
        .filter({ has: page.getByText(reason, { exact: true }) });
      await expect(row).toBeVisible();
      const cancel = row.getByRole('button', { name: 'Cancel visit' });
      if (await cancel.count() && await cancel.isEnabled()) {
        page.once('dialog', (dialog) => dialog.accept());
        await cancel.click();
        await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /\S/ })).toBeVisible();
      }

      // 3. Read the appointment list and verify the arranged visit remains booked.
      const list = await page.request.get('/api/appointments', { headers });
      expect(list.ok()).toBe(true);
      const { items: appointments } = await list.json() as {
        items: { id: string; status: string }[];
      };
      expect(appointments.find(({ id }) => id === appointment.id)?.status).toBe('booked');
    } finally {
      const cleanup = await page.request.patch('/api/appointments/' + appointment.id, {
        headers,
        data: { status: 'cancelled' },
      });
      expect(cleanup.ok(), 'release the scenario-owned appointment').toBe(true);
    }
  });
});
