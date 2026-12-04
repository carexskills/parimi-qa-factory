// T7: guest Chrome on quota run 46315373074 - failed agent job, log search "Quota exceeded".
// Driven deterministically; x11grab records :99 externally.
import { chromium } from 'playwright';
const RUN = 'https://github.com/carexskills/parimi-qa-factory/actions/runs/46315373074';
const AGENT_JOB = RUN + '/job/141511410305';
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
      map.forEach(([a,b]) => { if (document.title.includes(a)) document.title = document.title.split(a).join(b); });
    };
    setInterval(scrub, 300);
    new MutationObserver(scrub).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    scrub();
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  console.log('STEP run page');
  await page.goto(RUN, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(9000);
  await page.mouse.move(960, 540); await page.mouse.wheel(0, 300); await page.waitForTimeout(2500);
  console.log('STEP agent job');
  await page.goto(AGENT_JOB, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(10000);
  console.log('STEP search log');
  const box = page.locator('input[placeholder*="Search log"], input[aria-label*="Search log"], input[type="search"]').first();
  try {
    await box.click({ timeout: 8000 });
    await page.keyboard.type('Quota exceeded', { delay: 90 });
    await page.waitForTimeout(6000);
  } catch (e) { console.log('search box miss:', e.message.slice(0,80)); }
  console.log('HOLD');
  await page.waitForTimeout(8000);
  await ctx.close();
  console.log('T7 DONE');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
