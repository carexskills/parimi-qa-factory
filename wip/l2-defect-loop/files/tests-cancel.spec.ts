// tests/cancel.spec.ts - covers BR-DEMO-01
import { test, expect } from '@playwright/test';

test('cancel button hidden inside 24 hours [BR-DEMO-01]', async ({ page }) => {
  await page.goto('/bookings/visit-tomorrow');
  await expect(page.getByRole('button', { name: 'Cancel booking' })).toBeHidden();
});
