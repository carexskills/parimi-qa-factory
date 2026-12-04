import { chromium } from '@playwright/test';
import fs from 'fs';
const EMAIL = 'skillsinaction@mail.instinct.com';
const BASE = 'https://skillsinaction-pp.atlassian.net';
(async () => {
  const ctx = await chromium.launchPersistentContext('/home/sandbox/qa/film-l1/prof-jira', {
    channel: 'chrome', headless: false, viewport: { width: 1920, height: 1080 },
    ignoreDefaultArgs: ['--no-sandbox'],
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble']
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto('https://id.atlassian.com/manage-profile/security/api-tokens', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(9000);
  console.log('URL:', page.url());
  if (page.url().includes('step-up')) {
    console.log('STEPUP_WAITING');
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(5000);
      if (fs.existsSync('/tmp/stepup-code.txt')) {
        const code = fs.readFileSync('/tmp/stepup-code.txt', 'utf8').trim();
        await page.locator('input').first().fill(code);
        await page.getByRole('button', { name: /Verify/i }).first().click();
        await page.waitForTimeout(6000);
        console.log('STEPUP_SUBMITTED ->', page.url());
        break;
      }
    }
  }
  // revoke orphaned l4b
  const l4b = page.locator('tr, [role=row]', { hasText: 's7-filming-l4b' }).first();
  if (await l4b.count()) {
    await l4b.getByRole('button', { name: 'Revoke' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: /^Revoke$|^Delete$/i }).last().click().catch(() => {});
    await page.waitForTimeout(2500);
    console.log('L4B_REVOKED');
  }
  // also revoke old s7-filming (Dec 2, value trapped in vault)
  const old = page.locator('tr, [role=row]', { hasText: 's7-filming' }).filter({ hasNotText: 'l4' }).first();
  if (await old.count()) {
    await old.getByRole('button', { name: 'Revoke' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: /^Revoke$|^Delete$/i }).last().click().catch(() => {});
    await page.waitForTimeout(2500);
    console.log('OLD_REVOKED');
  }
  await page.getByRole('button', { name: 'Create API token', exact: true }).click();
  await page.waitForTimeout(2500);
  await page.locator('input').first().fill('s7-filming-l4c');
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await page.waitForTimeout(6000);
  const inputs = await page.evaluate(() => [...document.querySelectorAll('input')].map(el => el.value || '').filter(v => v.length > 20));
  console.log('INPUT_LENS:', JSON.stringify(inputs.map(v => v.length)));
  const token = inputs.find(v => v.startsWith('ATATT3'));
  if (token) {
    fs.writeFileSync('/home/sandbox/qa/.jira-env',
      'export JIRA_BASE_URL=' + BASE + '\nexport JIRA_EMAIL=' + EMAIL + '\nexport JIRA_API_TOKEN=' + token + '\n', { mode: 0o600 });
    console.log('ENV_WRITTEN len', token.length);
    for (let i = 0; i < 5; i++) {
      await new Promise(r => setTimeout(r, 20000));
      const res = await fetch(BASE + '/rest/api/3/myself', { headers: { 'Authorization': 'Basic ' + Buffer.from(EMAIL + ':' + token).toString('base64') } });
      console.log('AUTH_TEST', i, res.status);
      if (res.status === 200) break;
    }
  }
  console.log('DONE');
  await page.waitForTimeout(900000);
  await ctx.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
