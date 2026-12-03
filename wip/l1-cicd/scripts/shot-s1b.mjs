import { chromium } from '@playwright/test';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false,
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('https://github.com/carexskills/parimi-qa-factory/actions/runs/46315811739', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('text=prod-sim', { timeout: 30000 });
  const relabel = async () => {
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = []; let n;
      while ((n = walker.nextNode())) if (n.nodeValue && n.nodeValue.includes('sbparimi')) nodes.push(n);
      nodes.forEach(n => { n.nodeValue = n.nodeValue.split('sbparimi').join('Factory Bot'); });
      document.querySelectorAll('img.avatar, a[data-hovercard-type="user"] img').forEach(i => { i.style.visibility = 'hidden'; });
    }).catch(() => {});
  };
  await relabel();
  await page.waitForTimeout(2500);
  console.log('SCROLL-START');
  // gentle continuous scroll down over ~28s, then settle on annotations
  for (let i = 0; i < 140; i++) { await page.mouse.wheel(0, 4); await page.waitForTimeout(140); await relabel(); }
  console.log('SCROLL-END');
  const t0 = Date.now();
  while (Date.now() - t0 < 12000) { await relabel(); await page.waitForTimeout(400); }
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
