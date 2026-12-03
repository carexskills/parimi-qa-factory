In this folder, create exactly two files and nothing else.

1. business-rules/BR-DEMO-01.md with exactly this content:

# BR-DEMO-01
A booking cannot be cancelled less than 24 hours before the visit.

2. tests/cancel.spec.ts with exactly this content:

// tests/cancel.spec.ts - covers BR-DEMO-01
import { test, expect } from '@playwright/test';

test('cancel button hidden inside 24 hours [BR-DEMO-01]', async ({ page }) => {
  await page.goto('/bookings/visit-tomorrow');
  await expect(page.getByRole('button', { name: 'Cancel booking' })).toBeHidden();
});

Do not run the test and do not create any other files. When done, print the two file paths.
