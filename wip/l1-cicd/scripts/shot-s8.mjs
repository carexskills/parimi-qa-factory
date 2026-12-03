import { chromium } from '@playwright/test';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false,
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const url = 'https://github.com/carexskills/s7-ladder-demo/actions/runs/47168358608';
  const relabel = async () => {
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = []; let n;
      while ((n = walker.nextNode())) if (n.nodeValue && n.nodeValue.includes('sbparimi')) nodes.push(n);
      nodes.forEach(n => { n.nodeValue = n.nodeValue.split('sbparimi').join('Factory Bot'); });
      document.querySelectorAll('img.avatar, a[data-hovercard-type="user"] img').forEach(i => { i.style.visibility = 'hidden'; });
    }).catch(() => {});
  };
  await page.goto(url, { waitUntil: 'commit', timeout: 90000 });
  let last = 0;
  for (;;) {
    await relabel();
    await page.waitForTimeout(700);
    if (Date.now() - last > 8000) {
      last = Date.now();
      await page.reload({ waitUntil: 'commit', timeout: 90000 }).catch(() => {});
      await page.waitForTimeout(400);
    }
  }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
