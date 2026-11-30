import { expect, type Page } from '@playwright/test';

export class SignInPage {
  constructor(private readonly page: Page) {}

  async signIn(email: string, password: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Email address' }).fill(email);
    await this.page.getByRole('textbox', { name: 'Password' }).fill(password);
    await this.page.getByRole('button', { name: 'Sign in' }).click();
    await expect(this.page.getByRole('heading', { name: 'Verify it’s you' })).toBeVisible();
  }

  async enterOneTimeCode(code: string): Promise<void> {
    for (const [index, digit] of [...code].entries()) {
      await this.page.getByRole('textbox', { name: `Digit ${index + 1} of 6` }).fill(digit);
    }
    // SPA hash route: waitForURL's lifecycle wait races the hash change and can
    // hang until timeout. Poll the URL instead; the fixture asserts it too.
    await expect(this.page).toHaveURL(/#\/patient\/home$/, { timeout: 15_000 });
  }

  /**
   * Types a 6-digit code and reports whether it verified: true when the app
   * reached the patient home page, false when it rejected the code (the app
   * then clears the boxes for another attempt). Used by the sign-in fixture,
   * which can see a concurrent sign-in's code in the shared training inbox and
   * must try the next fresh code instead of failing the run.
   */
  async tryOneTimeCode(code: string): Promise<boolean> {
    for (const [index, digit] of [...code].entries()) {
      await this.page.getByRole('textbox', { name: `Digit ${index + 1} of 6` }).fill(digit);
    }
    try {
      await expect.poll(() => this.page.url(), { timeout: 4_000 }).toMatch(/#\/patient\/home$/);
      return true;
    } catch {
      // Rejected: wait until the app has shown the error and cleared the boxes.
      await expect(this.page.getByRole('textbox', { name: 'Digit 1 of 6' })).toHaveValue('', { timeout: 4_000 });
      return false;
    }
  }
}
