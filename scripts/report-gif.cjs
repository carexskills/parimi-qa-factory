// Capture the animated dashboard as a looping GIF for the email body.
// Loads the ANIM=1 dashboard HTML in headless Chromium, grabs frames while
// the load animations play, then stitches them with ffmpeg's palette filter
// (needs ffmpeg, preinstalled on GitHub's ubuntu runners).
//
// Env:
//   HTML_FILE   - animated dashboard HTML (default reports/dashboard-animated.html)
//   GIF_OUT     - GIF target (default reports/dashboard.gif)
//   DURATION_MS - capture window (default 2800: covers the 1.3s animations)
//   FPS         - frames per second (default 8)
//   WIDTH       - capture width in CSS px (default 390)
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const HTML_FILE = process.env.HTML_FILE || path.join('reports', 'dashboard-animated.html');
const GIF_OUT = process.env.GIF_OUT || path.join('reports', 'dashboard.gif');
const DURATION_MS = Number(process.env.DURATION_MS || 2800);
const FPS = Number(process.env.FPS || 8);
const WIDTH = Number(process.env.WIDTH || 390);

if (!fs.existsSync(HTML_FILE)) {
  console.error(`HTML_FILE ${HTML_FILE} does not exist.`);
  process.exit(2);
}

(async () => {
  const { chromium } = require('@playwright/test');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 } });
  await page.goto(`file://${path.resolve(HTML_FILE)}`);
  const height = await page.evaluate(() => document.body.firstElementChild.getBoundingClientRect().height);
  await page.setViewportSize({ width: WIDTH, height: Math.min(Math.ceil(height), 6000) });

  const frames = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'dash-gif-'));
  const interval = 1000 / FPS;
  const framesCount = Math.max(2, Math.round((DURATION_MS / 1000) * FPS));
  const el = page.locator('body > div').first();
  // Settled frame first: Outlook shows only a GIF's first frame, and Gmail
  // gets a clean start of the loop. Then reload to capture the animation.
  await page.waitForTimeout(DURATION_MS + 800);
  const settled = path.join(frames, 'settled.png');
  await el.screenshot({ path: settled });
  await page.reload();
  const t0 = Date.now();
  for (let i = 1; i <= framesCount; i += 1) {
    const target = t0 + (i - 1) * interval;
    const wait = target - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
    await el.screenshot({ path: path.join(frames, `frame-${String(i).padStart(3, '0')}.png`) });
  }
  await browser.close();
  fs.copyFileSync(settled, path.join(frames, 'frame-000.png'));
  fs.copyFileSync(settled, path.join(frames, `frame-${String(framesCount + 1).padStart(3, '0')}.png`));
  fs.copyFileSync(settled, path.join(frames, `frame-${String(framesCount + 2).padStart(3, '0')}.png`));

  // ffmpeg is on PATH on the GitHub runners; the Playwright Docker image
  // bundles it inside the browser cache instead.
  const ffmpeg = (() => {
    if (!spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).error) return 'ffmpeg';
    const os = require('node:os');
    for (const root of [process.env.PLAYWRIGHT_BROWSERS_PATH || '/ms-playwright', path.join(os.homedir(), '.cache/ms-playwright')]) {
      try {
        for (const dir of fs.readdirSync(root)) {
          if (dir.startsWith('ffmpeg-')) {
            const bin = path.join(root, dir, process.platform === 'win32' ? 'ffmpeg-win.exe' : 'ffmpeg-linux');
            if (fs.existsSync(bin)) return bin;
          }
        }
      } catch { /* cache root absent */ }
    }
    return 'ffmpeg'; // let execFileSync report the real error
  })();
  fs.mkdirSync(path.dirname(GIF_OUT), { recursive: true });
  execFileSync(ffmpeg, [
    '-y', '-framerate', String(FPS), '-i', path.join(frames, 'frame-%03d.png'),
    '-vf', `fps=${FPS},scale=${WIDTH}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4`,
    '-loop', '0', GIF_OUT,
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  fs.rmSync(frames, { recursive: true, force: true });
  const kb = Math.round(fs.statSync(GIF_OUT).size / 1024);
  console.log(`Dashboard GIF written to ${GIF_OUT} (${framesCount} frames, ${kb} KB)`);
})().catch((err) => {
  console.error(`Dashboard GIF capture failed: ${err.message}`);
  process.exit(1);
});
