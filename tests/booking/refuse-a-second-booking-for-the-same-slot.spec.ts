// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-01, BR-BOOK-02.
import { test, expect } from '../../fixtures/booking-patient.js';
import { nextWeekday } from '../../helpers/dates.js';
import { PatientBooking, clinicDay } from '../../pages/PatientBooking.js';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test.describe('PP-4 test plan — Patient books a visit and sees the copay', () => {
  test('Refuse a second booking for the same slot', async ({ page, browser, baseURL, newSilverPatient }) => {
    const secondContext = await browser.newContext({ baseURL, timezoneId: 'America/New_York' });
    const secondPage = await secondContext.newPage();
    const first = new PatientBooking(page);
    const second = new PatientBooking(secondPage);
    const date = nextWeekday(nextWeekday(nextWeekday(clinicDay())));
    try {
      // 1. Sign in as two unique patients and select the same future slot.
      await newSilverPatient(page);
      await newSilverPatient(secondPage);
      await first.open();
      await first.selectDay(date);
      const time = await first.timeLabel(false);
      await first.chooseTime(time);
      await second.open();
      await second.selectDay(date);
      await second.chooseTime(time);

      try {
        // 2. Confirm as patient A and verify the booked row in Upcoming.
        await first.confirmBooking();
        await first.finishBooking();
        const row = first.row(date, time);
        await expect(row.getByText('booked', { exact: true })).toBeVisible();

        // 3. Confirm the previously selected time as patient B and verify only A has the booking.
        await second.confirmBooking();
        const refusal = second.drawer.getByRole('alert');
        await expect(refusal).toBeVisible();
        await expect(refusal).toContainText('Someone just booked that slot.');
        await second.close();
        await second.appointments();
        await second.expectEmptyUpcoming();
        await page.reload();
        await expect(row.getByText('booked', { exact: true })).toBeVisible();
      } finally {
        try {
          await second.cleanUp();
        } finally {
          await first.cleanUp();
        }
      }
    } finally {
      await secondContext.close();
    }
  });
});
