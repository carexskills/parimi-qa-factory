// 7.3 T1 v2: logged-out GitHub PR #3 tour. addInitScript: relabel + title scrub BEFORE paint.
import { chromium } from '@playwright/test';
(async () => {
  const ctx = await chromium.launchPersistentContext('/tmp/prof-gh-l3b', {
    channel: 'chrome', headless: false, viewport: { width: 1920, height: 1080 },
    ignoreDefaultArgs: ['--no-sandbox'],
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--incognito']
  });
  await ctx.addInitScript(() => {
    const scrub = () => {
      const w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
      const nodes = []; let n;
      while ((n = w.nextNode())) if (n.nodeValue && n.nodeValue.includes('sbparimi')) nodes.push(n);
      nodes.forEach(n => { n.nodeValue = n.nodeValue.split('sbparimi').join('Factory Bot'); });
      if (document.title.includes('sbparimi')) document.title = document.title.split('sbparimi').join('Factory Bot');
      document.querySelectorAll('img.avatar, img[data-component="Avatar"], a[data-hovercard-type="user"] img').forEach(i => i.style.visibility='hidden');
    };
    setInterval(scrub, 300);
    new MutationObserver(scrub).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    scrub();
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto('https://github.com/carexskills/parimi-qa-factory/pull/3', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  const dwell = async (ms) => { await page.mouse.move(500 + Math.random()*500, 300 + Math.random()*220, { steps: 14 }); await page.waitForTimeout(ms); };
  await page.mouse.move(700, 320, { steps: 12 }); await dwell(3200);
  await page.mouse.wheel(0, 300); await dwell(2900);
  await page.mouse.wheel(0, 280); await dwell(2800);
  await page.mouse.move(560, 430, { steps: 10 }); await dwell(2400);   // hover run link
  await page.mouse.wheel(0, -580); await dwell(2700);
  await page.goto('https://github.com/carexskills/parimi-qa-factory/pull/3/checks', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  await dwell(3200);
  await page.mouse.move(420, 420, { steps: 10 }); await dwell(2700);
  await page.mouse.wheel(0, 240); await dwell(2400);
  await page.mouse.wheel(0, -240); await dwell(2200);
  await page.goto('https://github.com/carexskills/parimi-qa-factory/pull/3/files', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  await dwell(2800);
  await page.mouse.wheel(0, 350); await dwell(2500);
  await page.mouse.wheel(0, 350); await dwell(2300);
  console.log('DONE');
  await ctx.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
