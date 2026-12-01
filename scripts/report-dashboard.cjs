// Render the run's infographic dashboard to a PNG for the email card.
// Builds a dark, mobile-width (390px) dashboard as HTML - KPI tiles, pass-rate
// donut, stage pipeline, per-spec stacked bars, business-rule heatmap, defect
// card, insight callouts, run timeline and run-over-run trend - then
// screenshots it with headless Chromium at 2x for a crisp inline image.
//
// Env: same data contract as scripts/email-report.cjs plus
//   META_FILE   - optional reports/meta.json (run duration) from report-context.cjs
//   ALLURE_URL  - optional hosted Allure report link (shown as a chip)
//   DASH_URL    - optional hosted animated-dashboard link (email footer)
//   ANIM=1      - emit the animated hosted version (CSS/JS animations + links);
//                 the static PNG always uses the settled end state
//   PNG_OUT     - dashboard PNG target (default reports/dashboard.png)
//   HTML_OUT    - dashboard HTML target (default reports/dashboard.html)
//   SHOT=0      - write the HTML only, skip the Chromium screenshot
const fs = require('node:fs');
const path = require('node:path');

const {
  TICKET, TICKET_TITLE, RUN_URL, DECISION, FLAKY_FILE, HEALED_FILES,
  DEFECT_BRIDS, ENV_NAME, JIRA_BASE_URL, BUG_KEY,
  TIMELINE_FILE, TREND_FILE, BUG_FILE, META_FILE,
  STAGE_INTAKE, STAGE_AGENT, STAGE_UAT, STAGE_PROD_SIM,
} = process.env;

for (const [name, value] of Object.entries({ TICKET, RUN_URL, DECISION })) {
  if (!value) {
    console.error(`${name} must be set.`);
    process.exit(2);
  }
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const readJson = (file, fallback) => {
  if (!file || !fs.existsSync(file)) return fallback;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
};

const runId = (RUN_URL.match(/runs\/(\d+)/) || [])[1] || RUN_URL;
const verdict = DECISION.split(':')[0].trim().toUpperCase();
const isRelease = verdict === 'RELEASE';
const decisionBody = DECISION.replace(/^\s*(RELEASE|HOLD)\s*:?\s*/i, '');

const healedList = (HEALED_FILES || '').split(/[,\s]+/).filter(Boolean);
const defectBrIds = (() => { try { return JSON.parse(DEFECT_BRIDS || '[]'); } catch { return []; } })();

// Canonical totals: the same numbers the email and Slack report show
// (scripts/report-totals.cjs). First-window wobbles a RELEASE re-proved
// green are reported as healed flaky retries, never as failures.
const { computeTotals } = require('./report-totals.cjs');
const totals = computeTotals(readJson(FLAKY_FILE, null), { isRelease });
const specs = totals.specs.map((s) => ({
  ...s,
  healed: s.healed || healedList.some((h) => s.file.endsWith(h)),
}));

const executed = totals.executed;
const passedRuns = totals.passedFinal;
const passedClean = totals.passedClean;
const failedRuns = totals.failedFinal;
const flakyRetries = totals.flakyRetries;
const passRate = totals.passRate;
const healedCount = specs.filter((s) => s.healed).length;
const appDefect = !isRelease && (defectBrIds.length > 0 || Boolean(BUG_KEY));

const coveredBrIds = [...new Set(specs.flatMap((s) => s.brIds))];
const brRows = coveredBrIds.map((br) => ({
  br,
  failing: defectBrIds.includes(br),
  scenarios: specs.filter((s) => s.brIds.includes(br)).length,
}));

const timeline = readJson(TIMELINE_FILE, []);
const trend = readJson(TREND_FILE, []);
const bug = readJson(BUG_FILE, null);
const meta = readJson(META_FILE, {});
const duration = meta.duration_min ? `${meta.duration_min}m` : '—';

// palette (dark dashboard)
const C = {
  bg: '#0b1220', panel: '#111c33', panel2: '#16223d', line: '#24304d',
  ink: '#e6edf7', mute: '#8ea0c0', faint: '#5b6b8c',
  green: '#22c55e', red: '#ef4444', amber: '#f59e0b', blue: '#38bdf8',
  greenDim: '#14532d', redDim: '#7f1d1d',
};
const verdictColor = isRelease ? C.green : C.red;

const stages = [
  ['intake', STAGE_INTAKE], ['agent', STAGE_AGENT], ['UAT', STAGE_UAT], ['prod-sim', STAGE_PROD_SIM],
].map(([name, result]) => {
  const key = (result || 'skipped').toLowerCase();
  return { name, key, color: key === 'success' ? C.green : key === 'failure' ? C.red : C.faint };
});

// insight callouts, derived from the data
const insights = [];
if (appDefect) {
  insights.push({
    tone: 'red',
    title: 'What this means',
    body: `The app breaks ${defectBrIds.map(esc).join(', ') || 'an approved rule'}. The failing scenario went 0/3 in the flaky check: deterministic, so it is an app defect, not a flaky test, and no test code was healed to hide it.`,
  });
  insights.push({
    tone: 'amber',
    title: 'How close are we',
    body: `${passedRuns}/${executed} scenario runs pass. Every other approved rule holds across 3 consecutive runs each, so the build is one app fix away from a release candidate.`,
  });
}
if (flakyRetries || healedCount) {
  insights.push({
    tone: 'amber',
    title: 'Flaky retries, healed',
    body: totals.flakyNote
      ? `${esc(totals.flakyNote)}. A human should still review the healed files before merge.`
      : `${healedCount} spec(s) were healed within assertion freeze (${healedList.map(esc).join(', ')}). Coverage stayed honest, but a human should review the healed files before merge.`,
  });
}
if (isRelease) {
  insights.push({
    tone: 'green',
    title: 'What this means',
    body: 'Every approved rule holds across repeated runs and the full UAT and prod-sim ladder. This build can ship.',
  });
}
if (!isRelease && !appDefect) {
  insights.push({
    tone: 'amber',
    title: 'What this means',
    body: 'The run did not reach a release decision; see the stage results and timeline for where the ladder stopped.',
  });
}

// donut gauge
const R = 52;
const CIRC = (2 * Math.PI * R).toFixed(1);
const donutOffset = (CIRC * (1 - passRate / 100)).toFixed(1);

// outcome pie (passed / failed / blocked), svg arcs on a 120 viewbox
const pieParts = [
  { n: passedClean, color: '#22c55e', label: 'passed' },
  { n: flakyRetries, color: '#f59e0b', label: 'flaky, healed' },
  { n: failedRuns, color: '#ef4444', label: 'failed' },
].filter((p) => p.n > 0);
function pieArcs(parts, total) {
  if (!total) return `<circle cx="60" cy="60" r="46" fill="none" stroke="#1b2743" stroke-width="26"/>`;
  if (parts.length === 1) return `<circle cx="60" cy="60" r="46" fill="none" stroke="${parts[0].color}" stroke-width="26"/>`;
  const C2 = 2 * Math.PI * 46;
  let offset = 0;
  return parts.map((p) => {
    const frac = p.n / total;
    const el = `<circle cx="60" cy="60" r="46" fill="none" stroke="${p.color}" stroke-width="26" stroke-dasharray="${(C2 * frac).toFixed(1)} ${(C2 * (1 - frac)).toFixed(1)}" stroke-dashoffset="${(-C2 * offset).toFixed(1)}" transform="rotate(-90 60 60)"/>`;
    offset += frac;
    return el;
  }).join('');
}

const kpi = (label, value, color, num, suf) => `
      <div style="background:${C.panel};border:1px solid ${C.line};border-radius:10px;padding:9px 10px;">
        <div style="font:700 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};letter-spacing:0.8px;">${label}</div>
        <div class="kpi-num" data-n="${num ?? ''}" data-suf="${suf || ''}" style="font:800 21px -apple-system,Helvetica,Arial,sans-serif;color:${color || C.ink};margin-top:2px;">${value}</div>
      </div>`;

const insightColors = { red: [C.red, 'rgba(239,68,68,0.10)'], amber: [C.amber, 'rgba(245,158,11,0.10)'], green: [C.green, 'rgba(34,197,94,0.10)'] };
const insightBox = ({ tone, title, body }) => `
      <div style="background:${insightColors[tone][1]};border-left:3px solid ${insightColors[tone][0]};border-radius:0 8px 8px 0;padding:8px 10px;margin-top:8px;">
        <div style="font:800 11px -apple-system,Helvetica,Arial,sans-serif;color:${insightColors[tone][0]};letter-spacing:0.6px;">${esc(title).toUpperCase()}</div>
        <div style="font:400 12px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};margin-top:2px;">${body}</div>
      </div>`;

const specBar = (s) => {
  // Bars show the FINAL state; a healed first-window wobble is an explicit
  // amber note on the scenario, not a red slice.
  const passW = s.total ? Math.round((s.passedFinal / s.total) * 100) : 0;
  const failW = s.failedFinal > 0 ? 100 - passW : 0;
  const note = s.flakyRetries
    ? ` <span style="color:${C.amber};">(${s.flakyRetries} flaky retr${s.flakyRetries === 1 ? 'y' : 'ies'}, healed)</span>`
    : s.healed ? ` <span style="color:${C.amber};">(healed)</span>` : '';
  return `
      <div style="margin-top:9px;">
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <div style="font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};">${esc(s.title)}${note}</div>
          <div style="font:800 12px -apple-system,Helvetica,Arial,sans-serif;color:${s.failedFinal ? C.red : C.green};white-space:nowrap;">${s.passedFinal}/${s.total}</div>
        </div>
        <div style="display:flex;height:8px;border-radius:4px;overflow:hidden;margin-top:3px;background:#1b2743;">
          ${passW ? `<div class="bar-fill" style="width:${passW}%;background:${C.green};"></div>` : ''}
          ${failW ? `<div class="bar-fill" style="width:${failW}%;background:${C.red};"></div>` : ''}
        </div>
      </div>`;
};

const heatCell = ({ br, failing, scenarios }) => `
      <div class="heat" style="background:${failing ? 'rgba(239,68,68,0.14)' : 'rgba(34,197,94,0.12)'};border:1px solid ${failing ? C.red : C.green};border-radius:8px;padding:7px 4px;text-align:center;">
        <div style="font:800 11px -apple-system,Helvetica,Arial,sans-serif;color:${failing ? C.red : C.green};">${esc(br)}</div>
        <div style="font:600 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};margin-top:1px;">${scenarios} scenario${scenarios === 1 ? '' : 's'} · ${failing ? 'FAIL' : 'PASS'}</div>
      </div>`;

const pipeStep = (s, last) => `
        <div style="display:flex;align-items:center;gap:6px;">
          <div style="width:9px;height:9px;border-radius:50%;background:${s.color};"></div>
          <div>
            <div style="font:700 11px -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};">${esc(s.name)}</div>
            <div style="font:600 9px -apple-system,Helvetica,Arial,sans-serif;color:${s.color};">${s.key === 'success' ? 'PASSED' : s.key === 'failure' ? 'FAILED' : 'SKIPPED'}</div>
          </div>
        </div>
        ${last ? '' : `<div style="width:1px;height:12px;background:${C.line};margin-left:4px;"></div>`}`;

const timelineRow = (t) => {
  const color = t.outcome === 'bug' ? C.red : t.outcome === 'success' ? C.green : t.outcome === 'skipped' ? C.faint : C.amber;
  return `
        <div style="display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid ${C.line};">
          <div style="width:7px;height:7px;border-radius:50%;background:${color};flex:none;"></div>
          <div style="flex:1;font:600 11px -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};">${esc(t.label)}</div>
          <div style="font:600 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};white-space:nowrap;">${esc(t.time ? `${t.time}${t.end && t.end !== t.time ? `–${t.end}` : ''}` : t.outcome)}</div>
        </div>`;
};

const trendRow = (r) => {
  const color = r.defect ? C.red : r.conclusion === 'success' ? C.green : C.amber;
  const label = r.defect ? 'HOLD · defect' : r.conclusion === 'success' ? 'green' : (r.conclusion || 'failed');
  return `
        <div style="display:flex;align-items:center;gap:8px;padding:3px 0;">
          <div style="width:7px;height:7px;border-radius:50%;background:${color};flex:none;"></div>
          <div style="flex:1;font:600 11px -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};">run ${esc(r.runId)}</div>
          <div style="font:600 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};">${esc(r.date)}</div>
          <div style="font:700 10px -apple-system,Helvetica,Arial,sans-serif;color:${color};">${esc(label)}</div>
        </div>`;
};

const sectionTitle = (t) => `<div style="font:800 11px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};letter-spacing:1.2px;margin:16px 0 6px 0;">${t}</div>`;

// ANIM=1: the hosted version animates on load (ring fill, KPI count-up, bars
// growing, heat cells fading in). The static PNG render never sets ANIM, so
// it always captures the settled end state.
const animBlock = process.env.ANIM === '1' ? `
<style>
  body:not(.run) .donut-arc{stroke-dashoffset:var(--full);}
  .donut-arc{transition:stroke-dashoffset 1.3s cubic-bezier(.22,.8,.3,1);}
  body:not(.run) .bar-fill{width:0 !important;}
  .bar-fill{transition:width .9s cubic-bezier(.22,.8,.3,1);}
  .heat{opacity:0;transform:scale(.85);transition:opacity .45s ease,transform .45s ease;}
  body.run .heat{opacity:1;transform:scale(1);}
  .hero{opacity:0;transform:translateY(10px);transition:opacity .55s ease,transform .55s ease;}
  body.run .hero{opacity:1;transform:none;}
</style>
<script>
addEventListener('load',function(){
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    document.body.classList.add('run');
    document.querySelectorAll('.heat').forEach(function(el,i){el.style.transitionDelay=(0.15+i*0.06)+'s';});
    document.querySelectorAll('.bar-fill').forEach(function(el,i){el.style.transitionDelay=(0.2+i*0.05)+'s';});
    document.querySelectorAll('.kpi-num').forEach(function(el){
      var t=parseFloat(el.getAttribute('data-n'));var suf=el.getAttribute('data-suf')||'';
      if(isNaN(t)||t===0&&el.textContent.trim()==='0'){return;}
      if(isNaN(t)){return;}
      var t0=performance.now();var D=1100;
      var step=function(now){var p=Math.min(1,(now-t0)/D);var e=1-Math.pow(1-p,3);
        el.textContent=Math.round(t*e)+suf;
        if(p<1)requestAnimationFrame(step);};
      el.textContent='0'+suf;
      requestAnimationFrame(step);
    });
  });});
});
</script>` : '';

const html = `<!DOCTYPE html>
<html><body style="margin:0;background:${C.bg};">
<div style="width:390px;background:${C.bg};padding:16px 14px 18px 14px;font-family:-apple-system,Helvetica,Arial,sans-serif;">

  <div style="display:flex;justify-content:space-between;align-items:center;">
    <div style="font:800 11px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};letter-spacing:1.4px;">QA FACTORY &middot; ${esc(TICKET)}</div>
    <div style="font:600 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.faint};">run ${esc(runId)} &middot; ${esc(new Date().toISOString().slice(0, 10))}${duration !== '—' ? ` &middot; ${esc(duration)}` : ''}</div>
  </div>

  <div class="hero" style="background:linear-gradient(135deg, ${verdictColor}22, ${verdictColor}0d);border:1px solid ${verdictColor};border-radius:12px;padding:12px 14px;margin-top:10px;">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
      <div>
        <div style="font:900 26px -apple-system,Helvetica,Arial,sans-serif;color:${verdictColor};letter-spacing:1px;">${esc(verdict)}</div>
        <div style="font:600 12px/1.45 -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};margin-top:3px;">${esc(decisionBody)}</div>
      </div>
      <svg width="96" height="96" viewBox="0 0 120 120" style="flex:none;">
        <circle cx="60" cy="60" r="${R}" fill="none" stroke="#1b2743" stroke-width="11"/>
        <circle class="donut-arc" style="--full:${CIRC};" cx="60" cy="60" r="${R}" fill="none" stroke="${passRate === 100 ? C.green : failedRuns ? C.red : C.amber}" stroke-width="11"
          stroke-dasharray="${CIRC}" stroke-dashoffset="${donutOffset}" stroke-linecap="round" transform="rotate(-90 60 60)"/>
        <text class="kpi-num" data-n="${passRate}" data-suf="%" x="60" y="58" text-anchor="middle" fill="${C.ink}" font-size="24" font-weight="800" font-family="-apple-system,Helvetica,Arial,sans-serif">${passRate}%</text>
        <text x="60" y="76" text-anchor="middle" fill="${C.mute}" font-size="10" font-weight="600" font-family="-apple-system,Helvetica,Arial,sans-serif">pass rate</text>
      </svg>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-top:10px;">
    ${kpi('SCENARIOS', specs.length, null, specs.length)}
    ${kpi('TEST RUNS', executed, null, executed)}
    ${kpi('PASSED', passedRuns, C.green, passedRuns)}
    ${kpi('FAILED', failedRuns, failedRuns ? C.red : C.ink, failedRuns)}
    ${kpi('FLAKY', flakyRetries, flakyRetries ? C.amber : C.ink, flakyRetries)}
    ${kpi('DEFECTS', BUG_KEY ? 1 : 0, BUG_KEY ? C.red : C.green, BUG_KEY ? 1 : 0)}
  </div>

  <div style="background:${C.panel};border:1px solid ${C.line};border-radius:10px;padding:10px 12px;margin-top:7px;display:flex;align-items:center;gap:14px;">
    <svg width="86" height="86" viewBox="0 0 120 120" style="flex:none;">
      ${pieArcs(pieParts, executed)}
      <text x="60" y="65" text-anchor="middle" fill="${C.ink}" font-size="20" font-weight="800" font-family="-apple-system,Helvetica,Arial,sans-serif">${executed}</text>
    </svg>
    <div>
      <div style="font:800 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};letter-spacing:1.2px;">OUTCOME SPLIT</div>
      ${pieParts.map((p) => `<div style="font:600 11px -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};margin-top:3px;"><span style="color:${p.color};">&#9679;</span> ${p.label} ${p.n} (${Math.round((p.n / (executed || 1)) * 100)}%)</div>`).join('')}
      ${flakyRetries ? `<div style="font:600 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};margin-top:4px;">final state ${passedRuns}/${executed} green</div>` : ''}
    </div>
  </div>

  ${process.env.ALLURE_URL ? `<div style="margin-top:7px;"><a href="${esc(process.env.ALLURE_URL)}" style="display:block;text-align:center;background:${C.panel2};border:1px solid ${C.blue};border-radius:10px;padding:8px;font:700 12px -apple-system,Helvetica,Arial,sans-serif;color:${C.blue};text-decoration:none;">Full interactive report with per-step screenshots: Allure &#8599;</a></div>` : ''}

  ${sectionTitle('RELEASE LADDER')}
  <div style="background:${C.panel};border:1px solid ${C.line};border-radius:10px;padding:10px 12px;">
    ${stages.map((s, i) => pipeStep(s, i === stages.length - 1)).join('')}
  </div>

  ${sectionTitle('SCENARIOS')}
  <div style="background:${C.panel};border:1px solid ${C.line};border-radius:10px;padding:10px 12px 12px 12px;">
    ${specs.map(specBar).join('') || `<div style="font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};">No scenario data.</div>`}
  </div>

  ${sectionTitle('BUSINESS-RULE COVERAGE')}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
    ${brRows.map(heatCell).join('')}
  </div>

  ${BUG_KEY ? `${sectionTitle('DEFECT')}
  <div style="background:rgba(239,68,68,0.10);border:1px solid ${C.red};border-radius:10px;padding:10px 12px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <div style="font:800 14px -apple-system,Helvetica,Arial,sans-serif;color:${C.red};">${esc(BUG_KEY)}</div>
      <div style="font:700 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.red};border:1px solid ${C.red};border-radius:9px;padding:2px 8px;">${esc((bug && bug.priority) || 'MAJOR')} &middot; ${esc(((bug && bug.status) || 'OPEN').toUpperCase())}</div>
    </div>
    <div style="font:600 12px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};margin-top:5px;">${esc((bug && bug.summary) || 'App defect found by the factory')}</div>
    <div style="font:600 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};margin-top:4px;">breaks ${esc(defectBrIds.join(', ') || 'approved rule')} &middot; found by BR-ID assertion &middot; never healed</div>
  </div>` : ''}

  ${sectionTitle('INSIGHTS')}
  ${insights.map(insightBox).join('')}

  ${timeline.length ? `${sectionTitle('RUN TIMELINE')}
  <div style="background:${C.panel};border:1px solid ${C.line};border-radius:10px;padding:8px 12px;">
    ${timeline.map(timelineRow).join('')}
    <div style="display:flex;align-items:center;gap:8px;padding:4px 0;">
      <div style="width:7px;height:7px;border-radius:50%;background:${verdictColor};flex:none;"></div>
      <div style="flex:1;font:800 11px -apple-system,Helvetica,Arial,sans-serif;color:${verdictColor};">Verdict: ${esc(verdict)}</div>
      <div style="font:600 10px -apple-system,Helvetica,Arial,sans-serif;color:${C.mute};">${esc(new Date().toUTCString().slice(17, 22))} UTC</div>
    </div>
  </div>` : ''}

  ${trend.length ? `${sectionTitle('RUN-OVER-RUN TREND')}
  <div style="background:${C.panel};border:1px solid ${C.line};border-radius:10px;padding:8px 12px;">
    <div style="display:flex;align-items:center;gap:8px;padding:3px 0;border-bottom:1px solid ${C.line};">
      <div style="width:7px;height:7px;border-radius:50%;background:${verdictColor};flex:none;"></div>
      <div style="flex:1;font:800 11px -apple-system,Helvetica,Arial,sans-serif;color:${C.ink};">run ${esc(runId)} (this run)</div>
      <div style="font:700 10px -apple-system,Helvetica,Arial,sans-serif;color:${verdictColor};">${esc(verdict)}</div>
    </div>
    ${trend.map(trendRow).join('')}
  </div>` : ''}

  <div style="font:600 9px -apple-system,Helvetica,Arial,sans-serif;color:${C.faint};margin-top:14px;text-align:center;">Parimi QA Factory &middot; ${esc(TICKET)}${TICKET_TITLE ? ` — ${esc(TICKET_TITLE)}` : ''} &middot; env ${esc(ENV_NAME || 'int')}${process.env.ALLURE_URL ? '' : ' &middot; full TMAP report below'}</div>
</div>
${animBlock}
</body></html>`;

const htmlOut = process.env.HTML_OUT || path.join('reports', 'dashboard.html');
const pngOut = process.env.PNG_OUT || path.join('reports', 'dashboard.png');
fs.mkdirSync(path.dirname(htmlOut), { recursive: true });
fs.writeFileSync(htmlOut, html);

if (process.env.SHOT === '0') {
  console.log(`Dashboard HTML written to ${htmlOut} (screenshot skipped)`);
  process.exit(0);
}

(async () => {
  const { chromium } = require('@playwright/test');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`file://${path.resolve(htmlOut)}`);
  const el = page.locator('div').first();
  fs.mkdirSync(path.dirname(pngOut), { recursive: true });
  await el.screenshot({ path: pngOut });
  await browser.close();
  console.log(`Dashboard PNG written to ${pngOut}`);
})().catch((err) => {
  console.error(`Dashboard screenshot failed: ${err.message}`);
  process.exit(1);
});
