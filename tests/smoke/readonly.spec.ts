// Spec: signed-in Silver patient home; BR-IDs: none (prod-sim read-only smoke test).
// This test never writes: it signs in and reads only. It is the only tag allowed on prod-sim.
import { expect, test } from '../../fixtures/patient.js';

test('signed-in Silver patient can read the home page without creating data', { tag: '@readonly' }, async ({ page, signedInSilverPatient }) => {
  void signedInSilverPatient;
  await expect(page.getByRole('heading', { name: 'Home', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Good to see you, Sam' })).toBeVisible();
});
