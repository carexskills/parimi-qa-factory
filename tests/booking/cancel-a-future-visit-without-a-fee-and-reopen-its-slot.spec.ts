// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-03.
import { test, expect } from '../../fixtures/booking-patient.js';
import { nextWeekday } from '../../helpers/dates.js';
import { PatientBooking, clinicDay } from '../../pages/PatientBooking.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('PP-4 test plan — Patient books a visit and sees the copay', () => {
  test('Cancel a future visit without a fee and reopen its slot', async ({ page, newSilverPatient }) => {
    const booking = new PatientBooking(page);
    const date = nextWeekday(clinicDay());
    const balance = page.getByTestId('balance-due');
    const charges = page.getByRole('table').getByRole('row').filter({ has: page.getByRole('cell') });

    // 1. Sign in, create a future visit, and record its existing billing statements.
    await newSilverPatient(page);
    await booking.open();
    await booking.selectDay(date);
    const time = await booking.timeLabel(false);
    await booking.chooseTime(time);
    try {
      await booking.confirmBooking();
      await booking.finishBooking();
      const row = booking.row(date, time);
      await expect(row.getByText('booked', { exact: true })).toBeVisible();
      await page.getByRole('link', { name: 'Billing' }).click();
      await expect(balance).toBeVisible();
      const previousBalance = await balance.innerText();
      const previousCharges = await charges.allTextContents();

      // 2. Accept cancellation for the matching appointment and verify billing did not change.
      await booking.appointments();
      await booking.cancel(row);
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
