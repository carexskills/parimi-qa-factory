import { chromium } from '@playwright/test';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false,
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('https://github.com/carexskills/s7-ladder-demo/actions/runs/47172606099', { waitUntil: 'domcontentloaded' });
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
  const t0 = Date.now();
  while (Date.now() - t0 < 40000) {
    await page.click('text=resolve', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(2500); await relabel(); await page.waitForTimeout(1500);
    await page.goBack().catch(() => {});
    await page.waitForTimeout(2500); await relabel(); await page.waitForTimeout(1500);
  }
  console.log('DONE');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message.slice(0,120)); process.exit(1); });
