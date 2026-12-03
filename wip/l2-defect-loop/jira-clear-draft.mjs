import { chromium } from '@playwright/test';
(async () => {
  const ctx = await chromium.launchPersistentContext('/home/sandbox/qa/film-l1/prof-jira', {
    channel: 'chrome', headless: false, viewport: { width: 1280, height: 720 },
    ignoreDefaultArgs: ['--no-sandbox'], args: ['--window-size=1280,720','--no-first-run']
  });
  const page = ctx.pages()[0];
  await page.goto('https://skillsinaction-pp.atlassian.net/jira/browse/PP-10', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  console.log('signed in:', !page.url().includes('login'));
  console.log('draft tag present:', await page.evaluate(() => document.body.innerText.includes('Unsaved changes')));
  await ctx.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
