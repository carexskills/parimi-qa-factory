import { chromium } from '@playwright/test';
import fs from 'fs';
(async () => {
  const pw = fs.readFileSync('/home/sandbox/.vault/atlassian-jira-skills-in-action-634cbe/password', 'utf8').trim();
  const ctx = await chromium.launchPersistentContext('/home/sandbox/qa/film-l1/prof-jira', {
    channel: 'chrome', headless: false, viewport: { width: 1920, height: 1080 },
    ignoreDefaultArgs: ['--no-sandbox'],
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble']
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto('https://id.atlassian.com/login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  await page.locator('input[name="username"], input[type="email"]').first().fill('skillsinaction@mail.instinct.com');
  await page.getByRole('button', { name: /Continue/i }).first().click();
  await page.waitForTimeout(5000);
  const pwField = page.locator('input[type="password"]').first();
  if (await pwField.count()) {
    await pwField.fill(pw);
    await page.getByRole('button', { name: /Log in|Sign in/i }).first().click();
    await page.waitForTimeout(8000);
  }
  console.log('URL_AFTER_LOGIN:', page.url());
  await page.goto('https://skillsinaction-pp.atlassian.net/jira/browse/PP-15', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(10000);
  console.log('PP15_URL:', page.url());
  const h1 = await page.locator('h1').first().textContent().catch(() => 'NO_H1');
  console.log('H1:', (h1 || '').slice(0, 80));
  console.log('PARKED');
  await page.waitForTimeout(900000);
  await ctx.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
