// 7.3 T3: ci.yml gitleaks job on GitHub web (logged-out).
import { chromium } from '@playwright/test';
(async () => {
  const ctx = await chromium.launchPersistentContext('/tmp/prof-gh-l3c', {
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
      document.querySelectorAll('img.avatar, img[data-component="Avatar"]').forEach(i => i.style.visibility='hidden');
    };
    setInterval(scrub, 300);
    new MutationObserver(scrub).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    scrub();
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto('https://github.com/carexskills/parimi-qa-factory/blob/main/.github/workflows/ci.yml#L10', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(9000);
  const jiggle = async (ms) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      await page.mouse.move(600 + Math.random()*400, 350 + Math.random()*250, { steps: 8 });
      await page.mouse.wheel(0, 40); await page.waitForTimeout(900);
      await page.mouse.wheel(0, -40); await page.waitForTimeout(900);
    }
  };
  await jiggle(13000);              // gitleaks job header zone
  await page.mouse.wheel(0, 180);   // down to install step / version / sha
  await jiggle(13000);
  console.log('DONE');
  await ctx.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
