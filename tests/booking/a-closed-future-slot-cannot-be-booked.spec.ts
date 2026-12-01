// Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-01.
import { errors } from '@playwright/test';
import { appointmentSession, providerSlots, test, expect } from '../../fixtures/booking-patient.js';
import { PatientBooking, provider } from '../../pages/PatientBooking.js';
import { futureSlotDate } from './future-slot-date.js';

test.describe('Patient booking and cancellation', () => {
  test('Refuse a closed future slot', async ({ page, newSilverPatient }, testInfo) => {
    const booking = new PatientBooking(page);

    // 1. Sign in, open Book for Daniel Okafor, and choose a future clinic weekday.
    await newSilverPatient(page);
    await booking.open();
    const date = futureSlotDate(4, testInfo.repeatEachIndex);
    await booking.selectDay(date);
    const session = await appointmentSession(page, provider);
    const slot = (await providerSlots(page, session, date)).find(({ available }) => !available);
    if (!slot) throw new Error('No closed future slot for the refusal test');

    const closed = booking.times.getByRole('button', { name: slot.label, exact: true });
    try {
      // 2. Attempt to select the disabled time, then submit it through the patient API.
      const attempt = await closed.click({ timeout: 1_000 }).catch((error: unknown) => error);
      const refusal = await booking.submitSlot(session, slot.start);
      expect.soft(attempt).toBeInstanceOf(errors.TimeoutError);
      await expect.soft(closed).toBeDisabled();
      await expect.soft(booking.confirm).toBeDisabled();
      expect.soft(refusal.status()).toBeGreaterThanOrEqual(400);
      expect.soft(refusal.status()).toBeLessThan(500);

      // 3. Close the drawer and verify there is no booking under Appointments > Upcoming.
      await booking.close();
      await booking.appointments();
      await booking.expectEmptyUpcoming();
    } finally {
      await booking.cleanUp();
    }
  });
});
