// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-01.
import { errors } from '@playwright/test';
import { test, expect } from '../../fixtures/booking-patient.js';
import { nextWeekday } from '../../helpers/dates.js';
import { PatientBooking, clinicDay } from '../../pages/PatientBooking.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('PP-4 test plan — Patient books a visit and sees the copay', () => {
  test('A closed future slot cannot be booked', async ({ page, newSilverPatient }) => {
    const booking = new PatientBooking(page);

    // 1. Sign in and open the future date containing a closed slot.
    await newSilverPatient(page);
    await booking.open();
    await booking.selectDay(nextWeekday(nextWeekday(clinicDay())));

    // 2. Attempt to select a closed time and verify that booking remains disabled.
    const time = await booking.timeLabel(true);
    const closed = booking.times.getByRole('button', { name: time, exact: true });
    await expect(closed).toBeDisabled();
    await expect(closed.click({ timeout: 750 })).rejects.toBeInstanceOf(errors.TimeoutError);
    await expect(booking.confirm).toBeDisabled();

    // 3. Verify that the patient has no booking in Upcoming.
    await booking.close();
    await booking.appointments();
    await booking.expectEmptyUpcoming();
  });
});
