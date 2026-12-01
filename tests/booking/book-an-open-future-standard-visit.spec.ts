// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-01, BR-BOOK-04, BR-BOOK-06.
import { test, expect } from '../../fixtures/booking-patient.js';
import { PatientBooking } from '../../pages/PatientBooking.js';
import { futureSlotDate } from './future-slot-date.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('PP-4 test plan — Patient books a visit and sees the copay', () => {
  test('Book an open future standard visit and check the Silver copay and default reason', async ({ page, newSilverPatient }, testInfo) => {
    const booking = new PatientBooking(page);
    const date = futureSlotDate(2, testInfo.repeatEachIndex);

    // 1. Sign in as a Silver patient. Open the provider calendar and select an in-person visit and an enabled future time.
    await newSilverPatient(page);
    await booking.open();
    await booking.chooseVisitType('In person');
    await booking.selectDay(date);
    const time = await booking.timeLabel(false);
    await booking.chooseTime(time);

    // 2. Leave Reason for visit empty and verify the standard visit copay before confirming.
    await expect(booking.drawer.getByTestId('booking-copay')).toContainText('$15.00');

    try {
      // 3. Confirm the booking and verify the copay on Visit booked.
      await booking.confirmBooking();
      await expect(booking.confirmation).toBeVisible();
      await expect(booking.confirmation.getByTestId('confirmation-copay')).toHaveText('$15.00');

      // 4. Open Upcoming and verify the booked slot and its default reason.
      await booking.finishBooking();
      const row = booking.row(date, time);
      await expect(row).toBeVisible();
      await expect(row.getByText('booked', { exact: true })).toBeVisible();
      await expect(row.getByText('General visit', { exact: true })).toBeVisible();

      // 5. Open the receipt and verify the copay.
      await row.getByRole('button', { name: 'Receipt' }).click();
      await expect(booking.receipt).toBeVisible();
      await expect(booking.receipt.getByTestId('receipt-copay')).toHaveText('$15.00');
    } finally {
      await booking.cleanUp();
    }
  });
});
