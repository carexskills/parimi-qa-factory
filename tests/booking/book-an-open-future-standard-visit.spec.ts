// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-01, BR-BOOK-04, BR-BOOK-05, BR-BOOK-06.
import { test, expect } from '../../fixtures/booking-patient.js';
import { PatientBooking, provider } from '../../pages/PatientBooking.js';
import { futureSlotDate } from './future-slot-date.js';

test.describe('Patient booking and cancellation', () => {
  test('Book an open future standard visit and verify Silver copay, clinic time and default reason', async ({ page, newSilverPatient }, testInfo) => {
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
      // 3. Confirm the booking and verify the clinic-local Booked status and confirmation copay.
      const response = page.waitForResponse((result) =>
        new URL(result.url()).pathname === '/api/appointments' && result.request().method() === 'POST');
      await booking.confirmBooking();
      await expect(booking.confirmation).toBeVisible();
      expect((await response).status()).toBe(201);
      await expect(booking.confirmation.getByTestId('confirmation-copay')).toHaveText('$15.00');
      const clinicSlot = booking.slotLabel(date, time);
      const booked = page.getByRole('status').filter({ hasText: `Booked: ${provider}, ${clinicSlot}` });
      await expect(booked).toBeVisible();
      await expect.soft(booking.confirmation.getByText(clinicSlot, { exact: false }),
        'BR-BOOK-05: Visit booked shows the clinic-local appointment time').toBeVisible();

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
