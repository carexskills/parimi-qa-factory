// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-01.
import { errors } from '@playwright/test';
import { test, expect } from '../../fixtures/booking-patient.js';
import { PatientBooking } from '../../pages/PatientBooking.js';
import { futureSlotDate } from './future-slot-date.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('Patient booking and cancellation', () => {
  test('Refuse a closed future slot', async ({ page, newSilverPatient }) => {
    const booking = new PatientBooking(page);

    // 1. Sign in, open Book for Daniel Okafor, and choose the third future clinic weekday.
    await newSilverPatient(page);
    await booking.open();
    await booking.selectDay(futureSlotDate(3, 0));

    const time = await booking.timeLabel(true);
    const closed = booking.times.getByRole('button', { name: time, exact: true });
    await expect(closed).toBeDisabled();

    // 2. Attempt to select the closed time with no other time selected.
    await expect(closed.click({ timeout: 750 })).rejects.toBeInstanceOf(errors.TimeoutError);
    await expect(booking.confirm).toBeDisabled();

    // 3. Close the drawer and verify there is no booking under Appointments → Upcoming.
    await booking.close();
    await booking.appointments();
    await booking.expectEmptyUpcoming();
  });
});
