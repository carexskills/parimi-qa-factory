// Jira PP-10 preview FINAL: no --no-sandbox (no warning bar), discard description draft, click-driven tour.
import { chromium } from '@playwright/test';
const ISSUE = 'https://skillsinaction-pp.atlassian.net/jira/browse/PP-10';
const relabel = async (page) => {
  await page.evaluate(() => {
    const map = [['sbparimi','Factory Bot'],['suresh.parimi2','Factory Bot'],['reachparimi','Factory Bot']];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = walker.nextNode())) if (n.nodeValue) nodes.push(n);
    nodes.forEach(n => { let v = n.nodeValue; map.forEach(([a,b]) => { v = v.split(a).join(b); }); if (v !== n.nodeValue) n.nodeValue = v; });
    document.querySelectorAll('img').forEach(i => { if ((i.className||'').toString().toLowerCase().includes('avatar') || (i.alt||'').match(/avatar|parimi/i)) i.style.visibility = 'hidden'; });
  }).catch(() => {});
};
(async () => {
  const ctx = await chromium.launchPersistentContext('/home/sandbox/qa/film-l1/prof-jira', {
    channel: 'chrome', headless: false, viewport: { width: 1920, height: 1080 },
    ignoreDefaultArgs: ['--no-sandbox'],
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble']
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto(ISSUE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  const onlyNec = page.locator('button:has-text("Only necessary")');
  if (await onlyNec.count()) { await onlyNec.first().click().catch(()=>{}); await page.waitForTimeout(1200); }
  // discard description draft if present
  const unsaved = await page.evaluate(() => document.body.innerText.includes('Unsaved changes'));
  console.log('unsaved draft present:', unsaved);
  if (unsaved) {
    await page.mouse.click(760, 450); await page.waitForTimeout(2000);
    const cancel = page.getByRole('button', { name: 'Cancel' }).first();
    if (await cancel.count()) { await cancel.click(); await page.waitForTimeout(1500); }
    else { await page.keyboard.press('Escape'); await page.waitForTimeout(1500); }
    console.log('draft after cancel:', await page.evaluate(() => document.body.innerText.includes('Unsaved changes')));
  }
  await page.mouse.click(880, 640); await page.waitForTimeout(600);
  console.log('URL:', page.url());
  await relabel(page);
  const dwell = async (ms) => { await page.mouse.move(600 + Math.random()*450, 250 + Math.random()*180, { steps: 10 }); await relabel(page); await page.waitForTimeout(ms); };

  await page.mouse.click(1190, 188); await dwell(2600);            // status dropdown
  await page.keyboard.press('Escape'); await dwell(1500);
  await page.mouse.click(1150, 742); await dwell(2500);            // Development accordion
  await page.mouse.click(1150, 790); await dwell(2500);            // Automation accordion
  await page.mouse.click(1150, 742); await dwell(1400);            // collapse Development
  await page.mouse.click(1150, 768); await dwell(1700);            // collapse Automation
  await page.mouse.click(374, 430); await dwell(2300);             // Activity > Comments
  await page.mouse.click(300, 430); await dwell(1900);             // back to All
  await page.mouse.move(560, 328, { steps: 12 }); await dwell(2100); // hover run link
  await page.mouse.click(1386, 188); await dwell(2100);            // ... menu
  await page.keyboard.press('Escape'); await dwell(1400);
  await page.mouse.wheel(0, 110); await dwell(1500);
  await page.mouse.wheel(0, -110); await dwell(1500);
  console.log('DONE');
  await ctx.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
