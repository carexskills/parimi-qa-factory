import { chromium } from '@playwright/test';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false,
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const relabel = async () => {
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = []; let n;
      while ((n = walker.nextNode())) if (n.nodeValue && n.nodeValue.includes('sbparimi')) nodes.push(n);
      nodes.forEach(n => { n.nodeValue = n.nodeValue.split('sbparimi').join('Factory Bot'); });
      document.querySelectorAll('img.avatar').forEach(i => { i.style.visibility = 'hidden'; });
    }).catch(() => {});
  };
  const wiggle = async (sec) => {
    const t0 = Date.now(); let dir = 1;
    while (Date.now() - t0 < sec * 1000) {
      await page.mouse.wheel(0, 70 * dir); dir = -dir;
      await relabel(); await page.waitForTimeout(1300);
    }
  };
  await page.goto('https://github.com/carexskills/parimi-qa-factory/actions/runs/46315811739', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000); await relabel();
  console.log('PHASE-RUNPAGE');
  await wiggle(6);
  await page.click('text=prod-sim', { timeout: 15000 }).catch(e => console.log('CLICK-FAIL', e.message.slice(0,80)));
  await page.waitForTimeout(4000); await relabel();
  console.log('PHASE-JOBLOG');
  await wiggle(20);
  console.log('PHASE-LOGWIGGLE');
  await wiggle(8);
  await page.goBack(); await page.waitForTimeout(3500); await relabel();
  console.log('PHASE-HOLD');
  await wiggle(18);
  console.log('DONE');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message.slice(0,120)); process.exit(1); });
