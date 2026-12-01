// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-01.
import { errors } from '@playwright/test';
import { appointmentSession, test, expect } from '../../fixtures/booking-patient.js';
import { addDays, formatDate, formatTime, isWeekend } from '../../helpers/dates.js';
import { PatientBooking, clinicDay, provider } from '../../pages/PatientBooking.js';

test.describe('Patient booking and cancellation', () => {
  test('Refuse a past slot', async ({ page, newSilverPatient }) => {
    const booking = new PatientBooking(page);
    let past = addDays(clinicDay(), -1);
    while (isWeekend(past)) past = addDays(past, -1);

    // 1. Sign in and open the provider’s booking calendar.
    await newSilverPatient(page);
    await booking.open();

    const session = await appointmentSession(page, provider);
    try {
      // 2. Attempt to choose the past date, then submit a past clinic time through the patient API.
      const day = await booking.calendarDay(past, 'Previous');
      const attempt = await day.click({ timeout: 1_000 }).catch((error: unknown) => error);
      const pastStart = new Date(past);
      pastStart.setHours(8, 0, 0, 0);
      const refusal = await booking.submitSlot(session, `${formatDate(pastStart)}T${formatTime(pastStart)}:00`);
      expect.soft(attempt).toBeInstanceOf(errors.TimeoutError);
      await expect.soft(day).toBeDisabled();
      await expect.soft(booking.confirm).toBeDisabled();
      expect.soft(refusal.status()).toBeGreaterThanOrEqual(400);
      expect.soft(refusal.status()).toBeLessThan(500);

      // 3. Verify that the patient has no booking in Upcoming or Past.
      await booking.close();
      await booking.appointments();
      await booking.expectEmptyUpcoming();
      await page.getByRole('tab', { name: 'Past', exact: true }).click();
      await expect(page.getByRole('tabpanel').getByText('Nothing here yet.', { exact: true })).toBeVisible();
    } finally {
      await booking.cleanUp();
    }
  });
});
