const { chromium } = require('playwright');
const path = require('path');
const cards = [
  { file: 'title.png', p: { kick: 'SECTION 7 · LECTURE 7.5', head: 'Scale: budgets, concurrency and locks', sub: 'Bound by design — build the queue and the lock yourself', subtop: 560 } },
  { file: 'rule.png', p: { kick: 'THE RULE', head: 'Unattended does not mean unbounded.', sub: 'One run per ticket · a queue for duplicates · a lock that expires · a budget that fails loud', subtop: 560 } },
  { file: 'close.png', p: { kick: 'YOUR TURN', head: 'Find the four bounds.', sub: 'Name the failure each one prevents. Write it in bounds-<yourname>.md and open the PR.', subtop: 560 } },
];
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const c of cards) {
    const url = 'file://' + path.resolve('card.html') + '?r=' + c.file + '#' + encodeURIComponent(JSON.stringify(c.p));
    await page.goto(url);
    await page.waitForTimeout(400);
    await page.screenshot({ path: c.file });
    console.log('rendered', c.file);
  }
  await browser.close();
})();
