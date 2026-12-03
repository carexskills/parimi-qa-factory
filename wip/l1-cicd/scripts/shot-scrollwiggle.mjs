import { chromium } from '@playwright/test';
const [url, downSec, wigSec] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false,
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  const relabel = async () => {
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = []; let n;
      while ((n = walker.nextNode())) if (n.nodeValue && n.nodeValue.includes('sbparimi')) nodes.push(n);
      nodes.forEach(n => { n.nodeValue = n.nodeValue.split('sbparimi').join('Factory Bot'); });
      document.querySelectorAll('img.avatar').forEach(i => { i.style.visibility = 'hidden'; });
    }).catch(() => {});
  };
  await relabel();
  console.log('DOWN-START');
  const steps = Math.floor(downSec * 1000 / 250);
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, 12); await page.waitForTimeout(250); if (i % 8 === 0) await relabel(); }
  console.log('WIGGLE-START');
  const t0 = Date.now();
  let dir = 1;
  while (Date.now() - t0 < wigSec * 1000) {
    await page.mouse.wheel(0, 90 * dir); dir = -dir;
    await relabel();
    await page.waitForTimeout(1400);
  }
  console.log('DONE');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
