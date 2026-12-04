// 7.4 T6/T7: PP-16 parked page for refresh beats, masking active.
import { chromium } from '@playwright/test';
const ISSUE = 'https://skillsinaction-pp.atlassian.net/jira/browse/PP-16';
(async () => {
  const ctx = await chromium.launchPersistentContext('/home/sandbox/qa/film-l1/prof-jira', {
    channel: 'chrome', headless: false, viewport: { width: 1920, height: 1080 },
    ignoreDefaultArgs: ['--no-sandbox'],
    args: ['--window-size=1920,1080','--window-position=0,0','--no-first-run','--no-default-browser-check','--disable-session-crashed-bubble','--hide-crash-restore-bubble']
  });
  await ctx.addInitScript(() => {
    const map = [['sbparimi','Factory Bot'],['suresh.parimi2','Factory Bot'],['reachparimi','Factory Bot'],['Suresh Parimi','Factory Bot'],['Unsaved changes','']];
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
  await page.goto('https://github.com/carexskills/parimi-qa-factory/actions/runs/47272946951', { waitUntil: 'domcontentloaded' });
  const p2 = await ctx.newPage(); await p2.goto(ISSUE, { waitUntil: 'domcontentloaded' }); await p2.waitForTimeout(8000); await page.bringToFront();
  await page.waitForTimeout(15000);
  console.log('PARKED');
  await page.waitForTimeout(1200000);
  await ctx.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
