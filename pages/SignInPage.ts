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
}
