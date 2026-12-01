// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-01.
import { errors } from '@playwright/test';
import { test, expect } from '../../fixtures/booking-patient.js';
import { addDays, isWeekend } from '../../helpers/dates.js';
import { PatientBooking, clinicDay } from '../../pages/PatientBooking.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('PP-4 test plan — Patient books a visit and sees the copay', () => {
  test('A past slot cannot be booked', async ({ page, newSilverPatient }) => {
    const booking = new PatientBooking(page);
    let past = addDays(clinicDay(), -1);
    while (isWeekend(past)) past = addDays(past, -1);

    // 1. Sign in and open the provider’s booking calendar.
    await newSilverPatient(page);
    await booking.open();

    // 2. Navigate to the previous clinic-local weekday and attempt to choose it.
    const day = await booking.calendarDay(past, 'Previous');
    await expect(day).toBeDisabled();
    await expect(day.click({ timeout: 750 })).rejects.toBeInstanceOf(errors.TimeoutError);

    // 3. Verify that the patient has no booking in Upcoming or Past.
    await booking.close();
    await booking.appointments();
    await booking.expectEmptyUpcoming();
    await page.getByRole('tab', { name: 'Past', exact: true }).click();
    await expect(page.getByRole('tabpanel').getByText('Nothing here yet.', { exact: true })).toBeVisible();
  });
});
