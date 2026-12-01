import { expect, type Locator, type Page } from '@playwright/test';
import type { AppointmentSession } from '../fixtures/booking-patient.js';
import { BookingPage } from './BookingPage.js';

export function clinicDay(now = new Date()): Date {
  const date = now.toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
  return new Date(`${date}T12:00:00`);
}

export const provider = 'Daniel Okafor';

export class PatientBooking extends BookingPage {
  readonly drawer: Locator;
  readonly times: Locator;
  readonly confirm: Locator;
  readonly confirmation: Locator;
  readonly receipt: Locator;

  constructor(private readonly patientPage: Page) {
    super(patientPage);
    this.drawer = patientPage.getByRole('dialog').filter({
      has: patientPage.getByRole('heading', { name: /^Book with Daniel Okafor/ }),
    });
    this.times = this.drawer.getByRole('group', { name: 'Available times' });
    this.confirm = this.drawer.getByRole('button', { name: 'Confirm booking' });
    this.confirmation = patientPage.getByRole('dialog').filter({
      has: patientPage.getByRole('heading', { name: 'Visit booked', exact: true }),
    });
    this.receipt = patientPage.getByRole('dialog').filter({
      has: patientPage.getByRole('heading', { name: 'Visit receipt', exact: true }),
    });
  }

  async open(): Promise<void> {
    await this.patientPage.getByRole('link', { name: 'Home', exact: true }).click();
    await this.patientPage.getByRole('link', { name: 'Book a visit', exact: true }).click();
    await this.openFor(provider);
    await expect(this.times).toBeVisible();
  }

  async calendarDay(date: Date, direction: 'Next' | 'Previous' = 'Next'): Promise<Locator> {
    const label = date.toLocaleDateString('en-US', { dateStyle: 'full' });
    const month = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (!(await this.drawer.getByText(month, { exact: true }).isVisible())) {
      await this.drawer.getByRole('button', { name: `${direction} month` }).click();
    }
    return this.drawer.getByRole('button', { name: label, exact: true });
  }

  async selectDay(date: Date): Promise<void> {
    await (await this.calendarDay(date)).click();
    await expect(this.times).toBeVisible();
  }

  async close(): Promise<void> {
    await this.drawer.getByRole('button', { name: 'Close' }).click();
  }

  async expectEmptyUpcoming(): Promise<void> {
    await expect(this.patientPage.getByRole('tabpanel').getByText('Nothing here yet.', { exact: true })).toBeVisible();
  }

  async timeLabel(closed: boolean): Promise<string> {
    const time = this.times.getByRole('button', { disabled: closed }).first();
    await expect(time).toBeVisible();
    return time.innerText();
  }

  slotLabel(date: Date, time: string): string {
    const day = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return `${day}, ${time}`;
  }

  row(date: Date, time: string): Locator {
    return this.patientPage.getByRole('row').filter({ hasText: provider }).filter({ hasText: this.slotLabel(date, time) });
  }

  async submitSlot({ headers, providerId }: AppointmentSession, start: string) {
    return this.patientPage.request.post('/api/appointments', {
      headers,
      data: { providerId, start, type: 'In person', reason: 'General visit' },
    });
  }

  async finishBooking(): Promise<void> {
    await expect(this.confirmation).toBeVisible();
    await this.confirmation.getByRole('button', { name: 'Done' }).click();
  }

  async appointments(): Promise<void> {
    await this.patientPage.getByRole('link', { name: 'Appointments', exact: true }).click();
    await expect(this.patientPage.getByRole('tab', { name: 'Upcoming' })).toBeVisible();
  }

  async cancel(row: Locator): Promise<void> {
    this.patientPage.once('dialog', (dialog) => dialog.accept());
    await row.getByRole('button', { name: 'Cancel visit' }).click({ timeout: 5_000 });
    const cancelled = this.patientPage.getByRole('status').filter({ hasText: 'Visit cancelled.' });
    await expect(cancelled).toBeVisible();
    await expect(cancelled).toHaveText('Visit cancelled.');
    await expect(row).toHaveCount(0);
  }

  async cleanUp(): Promise<void> {
    const headers = await this.patientPage.evaluate(() => ({
      Authorization: 'Bearer ' + localStorage.getItem('parimipractice.token'),
    }));
    // Each booking scenario signs in with a patient created solely for that test.
    const response = await this.patientPage.request.get('/api/appointments', { headers });
    if (response.status() >= 400 && response.status() < 500) return;
    if (!response.ok()) throw new Error(`Appointment cleanup lookup returned HTTP ${response.status()}`);
    const { items } = await response.json() as { items: { id: string; status: string }[] };
    for (const appointment of items.filter(({ status }) => status === 'booked')) {
      const cancellation = await this.patientPage.request.patch(`/api/appointments/${appointment.id}`, {
        headers,
        data: { status: 'cancelled' },
      });
      if (!cancellation.ok() && (cancellation.status() < 400 || cancellation.status() >= 500)) {
        throw new Error(`Appointment cleanup returned HTTP ${cancellation.status()}`);
      }
    }
  }
}
