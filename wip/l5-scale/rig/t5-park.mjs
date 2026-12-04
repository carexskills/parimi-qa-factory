// T7-quota-run: guest Chrome on public run 46315373074, identity relabeled, scroll to failed-loud line.
import { chromium } from '@playwright/test';
const URL = 'https://github.com/carexskills/parimi-qa-factory/actions/workflows/factory-mini.yml';
(async () => {
  const ctx = await chromium.launchPersistentContext('/tmp/l5-guest-prof', {
    channel: 'chrome', headless: false, viewport: { width: 1920, height: 1080 },
    ignoreDefaultArgs: ['--no-sandbox'],
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble']
  });
  await ctx.addInitScript(() => {
    const map = [['sbparimi','Factory Bot'],['suresh.parimi2','Factory Bot'],['reachparimi','Factory Bot'],['Suresh Parimi','Factory Bot']];
    const scrub = () => {
      const w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
      const nodes = []; let n;
      while ((n = w.nextNode())) if (n.nodeValue) nodes.push(n);
      nodes.forEach(n => { let v = n.nodeValue; map.forEach(([a,b]) => { v = v.split(a).join(b); }); if (v !== n.nodeValue) n.nodeValue = v; });
    };
    setInterval(scrub, 300);
    new MutationObserver(scrub).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    scrub();
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(12000);
  console.log('PARKED mini');
  await page.waitForTimeout(600000);
  await ctx.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
