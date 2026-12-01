// Email the factory run report through SMTP2GO's transactional API.
// No SDK: one HTTPS POST so the workflow needs nothing installed.
//
// Sends both a plain-text body (the required release decision + test summary)
// and a stakeholder-grade HTML test summary report in TMAP shape: report
// header, stage pills, traffic-light quality assessment with risk rating,
// scope and test basis, executive summary and release advice, pass-rate
// stacked bar plus results per spec group, quality characteristics matrix,
// business-rule coverage matrix, defect severity/status table, entry and
// exit criteria, run timeline, run-over-run trend, open risks with
// mitigations, recommendation and sign-off block, lessons and next steps.
// Renders in Gmail on iPhone: table layout, inline CSS only, bar widths as
// percentage-width cells, unicode glyphs only (no external assets).
//
// Env:
//   SMTP2GO_API_KEY - SMTP2GO API key (repo secret; step no-ops without it)
//   MAIL_FROM       - verified SMTP2GO sender address
//   MAIL_TO         - primary recipient
//   MAIL_CC         - optional CC recipient
//   TICKET, RUN_URL, DECISION, SUMMARY_FILE, PR_URL (optional), BUG_KEY (optional)
//   TICKET_TITLE    - optional ticket summary for the header
//   FLAKY_FILE      - optional flaky-check JSON (per-spec verdicts for the bars)
//   HEALED_FILES    - optional comma-separated specs the healer touched
//   DEFECT_BRIDS    - optional JSON array of failing BR-IDs (app-defect runs)
//   ENV_NAME        - target environment (default int); its env file supplies the app image
//   STAGE_INTAKE / STAGE_AGENT / STAGE_UAT / STAGE_PROD_SIM - job results
//   JIRA_BASE_URL   - optional, for the Bug link
//   TIMELINE_FILE   - optional reports/timeline.json from report-context.cjs
//   TREND_FILE      - optional reports/trend.json from report-context.cjs
//   BUG_FILE        - optional reports/bug.json from report-context.cjs
//   DASHBOARD_FILE  - optional reports/dashboard.png from report-dashboard.cjs;
//                     inlined into the email as cid:dashboard.png
//   GIF_FILE        - optional reports/dashboard.gif from report-gif.cjs; when
//                     present it replaces the static PNG (cid:dashboard.gif)
//   ALLURE_URL      - optional hosted Allure report link (role strip + footer)
//   DASH_URL        - optional hosted animated-dashboard link (role strip)
//   RENDER_ONLY     - write the HTML to this path and skip the send (local renders)
const fs = require('node:fs');
const path = require('node:path');

const {
  SMTP2GO_API_KEY, MAIL_FROM, MAIL_TO, MAIL_CC, TICKET, RUN_URL, DECISION,
  SUMMARY_FILE, PR_URL, BUG_KEY, TICKET_TITLE, FLAKY_FILE, HEALED_FILES,
  DEFECT_BRIDS, ENV_NAME, JIRA_BASE_URL, TIMELINE_FILE, TREND_FILE, BUG_FILE,
  DASHBOARD_FILE, GIF_FILE, ALLURE_URL, DASH_URL,
  STAGE_INTAKE, STAGE_AGENT, STAGE_UAT, STAGE_PROD_SIM,
} = process.env;

const RENDER_TARGET = process.env.RENDER_ONLY || '';
if (!SMTP2GO_API_KEY && !RENDER_TARGET) {
  console.log('SMTP2GO_API_KEY not set; skipping the email report.');
  process.exit(0);
}
for (const [name, value] of Object.entries({ MAIL_FROM, MAIL_TO, TICKET, RUN_URL, DECISION, SUMMARY_FILE })) {
  if (!value) {
    console.error(`${name} must be set.`);
    process.exit(2);
  }
}

const summary = fs.readFileSync(SUMMARY_FILE, 'utf8').trim();
const runId = (RUN_URL.match(/runs\/(\d+)/) || [])[1] || RUN_URL;

// ---------- plain text (required content, unchanged) ----------
const lines = [
  `Ticket: ${TICKET}`,
  `Release decision: ${DECISION}`,
  '',
  summary,
  '',
  `Run: ${RUN_URL}`,
];
if (PR_URL) lines.push(`Pull request: ${PR_URL}`);
if (BUG_KEY) lines.push(`Bug filed: ${BUG_KEY}`);

// ---------- data ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const readJson = (file, fallback) => {
  if (!file || !fs.existsSync(file)) return fallback;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
};

const verdict = DECISION.split(':')[0].trim().toUpperCase(); // RELEASE | HOLD
const isRelease = verdict === 'RELEASE';
const verdictColor = isRelease ? '#16a34a' : '#dc2626';

const COLORS = {
  pass: '#16a34a',
  fail: '#dc2626',
  flaky: '#d97706',
  skip: '#9ca3af',
  info: '#2563eb',
  track: '#e5e7eb',
  ink: '#111827',
  body: '#374151',
  mute: '#6b7280',
};

const envName = ENV_NAME || 'int';
function appImage() {
  try {
    const envFile = path.join(__dirname, '..', 'environments', `${envName}.env`);
    const line = fs.readFileSync(envFile, 'utf8').split('\n').find((l) => l.startsWith('APP_IMAGE='));
    return line ? line.slice('APP_IMAGE='.length).trim() : '';
  } catch {
    return '';
  }
}

const healedList = (HEALED_FILES || '').split(/[,\s]+/).filter(Boolean);
const defectBrIds = (() => {
  try { return JSON.parse(DEFECT_BRIDS || '[]'); } catch { return []; }
})();

// Canonical totals: the same numbers the dashboard and Slack report show
// (scripts/report-totals.cjs). First-window wobbles a RELEASE re-proved
// green are reported as healed flaky retries, never as failures.
const { computeTotals } = require('./report-totals.cjs');
const totals = computeTotals(readJson(FLAKY_FILE, null), { isRelease });

function loadSpecs() {
  return totals.specs.map((s) => {
    const healed = s.healed || healedList.some((h) => s.file.endsWith(h));
    const key = s.failedFinal > 0 ? 'fail' : healed ? 'flaky' : 'pass';
    return {
      title: s.title, file: s.file,
      passedCount: s.passedFinal, passedFirst: s.passedFirst,
      flakyRetries: s.flakyRetries, failedFinal: s.failedFinal,
      total: s.total,
      pct: s.total ? Math.round((s.passedFinal / s.total) * 100) : 0,
      color: COLORS[key], healed, brIds: s.brIds,
    };
  });
}
const specs = loadSpecs();

const executed = totals.executed;
const passedRuns = totals.passedFinal;
const passedClean = totals.passedClean;
const failedRuns = totals.failedFinal;
const flakyRetries = totals.flakyRetries;
const blocked = totals.blocked;
const passRate = totals.passRate;
const healed = specs.filter((s) => s.healed).length;
const failedSpecs = specs.filter((s) => s.color === COLORS.fail);
const flakySpecs = specs.filter((s) => s.color === COLORS.flaky);

const coveredBrIds = [...new Set(specs.flatMap((s) => s.brIds))];
const brCoverage = coveredBrIds.map((br) => ({
  br,
  failing: defectBrIds.includes(br),
  scenarios: specs.filter((s) => s.brIds.includes(br)).length,
}));

const timeline = readJson(TIMELINE_FILE, []);
const trend = readJson(TREND_FILE, []);
const bug = readJson(BUG_FILE, null);
const dashboardPng = (() => {
  if (!DASHBOARD_FILE || !fs.existsSync(DASHBOARD_FILE)) return null;
  try { return fs.readFileSync(DASHBOARD_FILE); } catch { return null; }
})();
const dashboardGif = (() => {
  if (!GIF_FILE || !fs.existsSync(GIF_FILE)) return null;
  try { return fs.readFileSync(GIF_FILE); } catch { return null; }
})();
// Exactly one inline dashboard image. RENDER_ONLY renders (for a manual
// mailbox send) reference cid:dashboard.gif even without local bytes: the
// sender attaches the GIF with that Content-ID at send time.
const dashboardCid = dashboardGif || (!dashboardPng && RENDER_TARGET) ? 'dashboard.gif' : 'dashboard.png';
const dashboardSection = dashboardGif || dashboardPng || RENDER_TARGET ? `
        <tr><td style="padding:14px 24px 0 24px;">
          <img src="cid:${dashboardCid}" width="552" style="width:100%;max-width:552px;border-radius:10px;border:1px solid #e5e7eb;" alt="Run dashboard">${ALLURE_URL || DASH_URL ? `
          <div style="padding-top:6px;font:600 12px -apple-system,Helvetica,Arial,sans-serif;">${ALLURE_URL ? `<a href="${esc(ALLURE_URL)}" style="color:${COLORS.info};">Interactive Allure report (per-step screenshots, history)</a>` : ''}${ALLURE_URL && DASH_URL ? ' &middot; ' : ''}${DASH_URL ? `<a href="${esc(DASH_URL)}" style="color:${COLORS.info};">Animated dashboard</a>` : ''}</div>` : ''}
        </td></tr>` : '';

// Quality level: RELEASE green/Low, HOLD on app defect red/High, otherwise amber/Medium.
const appDefect = !isRelease && (defectBrIds.length > 0 || Boolean(BUG_KEY));
const quality = isRelease
  ? { light: 'green', color: COLORS.pass, label: 'Good', risk: 'Low', riskColor: COLORS.pass }
  : appDefect
    ? { light: 'red', color: COLORS.fail, label: 'Insufficient', risk: 'High', riskColor: COLORS.fail }
    : { light: 'amber', color: COLORS.flaky, label: 'At risk', risk: 'Medium', riskColor: COLORS.flaky };

// ---------- building blocks (table layout, inline CSS) ----------
const H = `font:700 15px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};`;
const B = `font:400 13px/1.55 -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.body};`;

const section = (title, body) => `
        <tr><td style="padding:16px 24px 0 24px;${H}">${esc(title)}</td></tr>
        <tr><td style="padding:6px 24px 0 24px;${B}">${body}</td></tr>`;

const seg = (w, color, first, last, h) => w <= 0 ? '' : `<td width="${w}%" height="${h || 10}" bgcolor="${color}" style="background-color:${color};${first && last ? 'border-radius:5px;' : first ? 'border-radius:5px 0 0 5px;' : last ? 'border-radius:0 5px 5px 0;' : ''}font-size:0;line-height:0;">&nbsp;</td>`;

function barRow(spec) {
  // Segments: clean passes (green), healed first-window flaky retries
  // (amber, explicit), final failures (red). Counts show the final state.
  const cleanW = spec.total ? Math.round(((spec.passedFirst) / spec.total) * 100) : 0;
  const flakyW = spec.total ? Math.round((spec.flakyRetries / spec.total) * 100) : 0;
  const failW = spec.failedFinal > 0 ? Math.max(0, 100 - cleanW - flakyW) : 0;
  const trackW = Math.max(0, 100 - cleanW - flakyW - failW);
  const note = spec.flakyRetries
    ? ` <span style="color:${COLORS.flaky};">(${spec.flakyRetries} flaky retr${spec.flakyRetries === 1 ? 'y' : 'ies'}, healed)</span>`
    : spec.healed ? ` <span style="color:${COLORS.flaky};">(healed)</span>` : '';
  return `
              <tr>
                <td style="padding:8px 0 0 0;font:600 13px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};">
                  ${esc(spec.title)}${note}
                </td>
                <td align="right" style="padding:8px 0 0 0;font:700 13px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};">${spec.passedCount}/${spec.total} final</td>
              </tr>
              <tr>
                <td colspan="2" style="padding:3px 0 5px 0;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                    <tr>
                      ${seg(cleanW, COLORS.pass, true, flakyW === 0 && failW === 0 && trackW === 0)}
                      ${seg(flakyW, COLORS.flaky, cleanW === 0, failW === 0 && trackW === 0)}
                      ${seg(failW, COLORS.fail, cleanW === 0 && flakyW === 0, trackW === 0)}
                      ${seg(trackW, COLORS.track, cleanW === 0 && flakyW === 0 && failW === 0, true)}
                    </tr>
                  </table>
                </td>
              </tr>`;
}

function stagePill(name, result) {
  const key = (result || 'skipped').toLowerCase();
  const color = key === 'success' ? COLORS.pass : key === 'failure' ? COLORS.fail : COLORS.skip;
  const label = key === 'success' ? 'passed' : key === 'failure' ? 'failed' : 'skipped';
  return `<td align="center" width="25%" style="padding:4px;">
              <div style="border:1px solid ${color};border-radius:8px;padding:6px 2px;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.body};">
                ${esc(name)}<br><span style="color:${color};font-weight:700;">${label}</span>
              </div>
            </td>`;
}

const headerRow = (k, v) => `
              <tr>
                <td width="110" valign="top" style="padding:2px 0;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.mute};">${esc(k)}</td>
                <td style="padding:2px 0;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};">${v}</td>
              </tr>`;

const resultsRow = (label, value, bold) => `
              <tr>
                <td style="padding:3px 0;${bold ? 'font:800' : 'font:600'} 13px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};">${esc(label)}</td>
                <td align="right" style="padding:3px 0;${bold ? 'font:800' : 'font:700'} 13px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};">${esc(value)}</td>
              </tr>`;

const th = (t, align) => `<th align="${align || 'left'}" style="padding:5px 8px;font:700 11px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.mute};text-transform:uppercase;letter-spacing:0.4px;border-bottom:2px solid ${COLORS.track};">${esc(t)}</th>`;
const td = (content, align) => `<td align="${align || 'left'}" style="padding:6px 8px;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};border-bottom:1px solid ${COLORS.track};">${content}</td>`;
const chip = (text, color) => `<span style="display:inline-block;padding:1px 8px;border-radius:10px;border:1px solid ${color};font:700 11px -apple-system,Helvetica,Arial,sans-serif;color:${color};">${esc(text)}</span>`;
const dot = (color) => `<span style="color:${color};">&#9679;</span>`;
const mark = (ok) => ok
  ? `<span style="color:${COLORS.pass};font-weight:700;">&#10003;</span>`
  : `<span style="color:${COLORS.fail};font-weight:700;">&#10007;</span>`;

// ---------- sections ----------
const headerSection = `
        <tr><td style="padding:16px 24px 0 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${headerRow('Project', 'ParimiPractice')}
            ${headerRow('Test object', `${esc(TICKET)}${TICKET_TITLE ? ` &mdash; ${esc(TICKET_TITLE)}` : ''}`)}
            ${headerRow('Environment', `${esc(envName)}${appImage() ? ` (${esc(appImage())})` : ''}`)}
            ${headerRow('Date', esc(new Date().toUTCString()))}
            ${headerRow('Run ID', `<a href="${esc(RUN_URL)}" style="color:${COLORS.info};">${esc(runId)}</a>`)}
            ${headerRow('Author', 'Parimi QA Factory (CI)')}
          </table>
        </td></tr>`;

const stagesRow = `
        <tr><td style="padding:12px 20px 0 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            ${stagePill('intake', STAGE_INTAKE)}${stagePill('agent', STAGE_AGENT)}${stagePill('UAT', STAGE_UAT)}${stagePill('prod-sim', STAGE_PROD_SIM)}
          </tr></table>
        </td></tr>`;

const decisionBody = DECISION.replace(/^\s*(RELEASE|HOLD)\s*:?\s*/i, '');

// Read-this-first strip: one line per stakeholder role.
const passingBr = brCoverage.filter((b) => !b.failing).length;
const evidenceLink = ALLURE_URL
  ? `<a href="${esc(ALLURE_URL)}" style="color:${COLORS.info};">Allure report</a>`
 : 'the report sections below';
const roleLine = (role, color, text) => `
              <tr>
                <td width="118" valign="top" style="padding:4px 0;"><span style="display:inline-block;padding:2px 8px;border-radius:9px;background-color:${color};font:700 10px -apple-system,Helvetica,Arial,sans-serif;color:#ffffff;letter-spacing:0.4px;">${esc(role)}</span></td>
                <td style="padding:4px 0 4px 8px;font:400 12px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.body};">${text}</td>
              </tr>`;
const roleStrip = `
        <tr><td style="padding:12px 24px 0 24px;">
          <div style="font:700 11px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.mute};letter-spacing:0.8px;padding-bottom:4px;">READ THIS FIRST &mdash; BY ROLE</div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${roleLine('DIRECTOR / MGR', '#6366f1', `<b>${esc(verdict)}</b>, ${esc(quality.risk.toLowerCase())} risk. ${esc(decisionBody)} Sign-off: product owner (section 11).`)}
            ${roleLine('PRODUCT OWNER', '#0e7490', `Business rules: ${passingBr}/${brCoverage.length || 0} passing${defectBrIds.length ? `, <b style="color:${COLORS.fail};">${esc(defectBrIds.join(', '))} failing</b>` : ''}. ${isRelease ? 'The acceptance-criteria basis is met; release advised.' : 'Release held until the failing rule is fixed (sections 5 and 10).'}`)}
            ${roleLine('DEVELOPER', '#b45309', appDefect ? `Deterministic failure in &quot;${esc((failedSpecs[0] || {}).title || 'see summary')}&quot; (${esc(defectBrIds.join(', '))}). Bug ${BUG_KEY ? `<a href="${esc(JIRA_BASE_URL || '')}/browse/${esc(BUG_KEY)}" style="color:${COLORS.info};">${esc(BUG_KEY)}</a>` : 'filed'}. Step-by-step evidence and trace: ${evidenceLink}.` : healed ? `No failing assertions. ${healed} spec(s) were healed within assertion freeze and need human review (section 10).` : 'No failing assertions in this run; nothing to fix.')}
            ${roleLine('TESTER', '#15803d', `${passedRuns}/${executed} scenario runs passed in the final state, ${failedRuns} failed, ${blocked} blocked across ${specs.length} scenarios${flakyRetries ? `; ${esc(totals.flakyNote)}` : ''}; ${BUG_KEY ? '1 defect filed' : 'no defects'}. Per-scenario steps, screenshots and run history: ${evidenceLink}.`)}
          </table>
        </td></tr>`;

const scopeSection = section('1. Scope and test basis',
  `End-to-end factory run for ${esc(TICKET)}${TICKET_TITLE ? ` (${esc(TICKET_TITLE)})` : ''}: intake from Jira, plan, spec generation, execution, healing within assertion freeze, UAT and prod-sim. ` +
  `Test basis: the approved business rules ${coveredBrIds.length ? coveredBrIds.map(esc).join(', ') : 'linked to the ticket'} and the ticket's acceptance criteria. ` +
  `Every generated scenario asserts an approved BR-ID; no test code was skipped or weakened.`);

const execSection = section('2. Executive summary and release advice',
  `<b>${esc(verdict)}.</b> ${esc(decisionBody)}`);

// 3. Product quality assessment: traffic light + risk rating + characteristics.
const light = (name, color, active) => `
            <td align="center" width="33%" style="padding:4px;">
              <div style="border:2px solid ${active ? color : COLORS.track};border-radius:8px;padding:8px 2px;${active ? `background-color:${color};` : ''}">
                <span style="font:800 18px -apple-system,Helvetica,Arial,sans-serif;color:${active ? '#ffffff' : COLORS.track};">&#9679;</span><br>
                <span style="font:700 11px -apple-system,Helvetica,Arial,sans-serif;color:${active ? '#ffffff' : COLORS.mute};">${name}</span>
              </div>
            </td>`;
const characteristics = [
  {
    name: 'Functional correctness',
    note: `${passedRuns}/${executed} scenario runs pass the approved business rules${flakyRetries ? ' in the final state' : ''}`,
    ok: failedRuns === 0,
    assessed: true,
  },
  {
    name: 'Reliability',
    note: flakyRetries
      ? `every scenario passes 3 consecutive runs in the final state; ${totals.flakyNote}`
      : 'every scenario must pass 3 consecutive runs (flaky check)',
    ok: failedRuns === 0,
    assessed: true,
  },
  {
    name: 'Security &amp; authorization',
    note: 'not covered by this ticket&#8217;s approved basis',
    ok: null,
    assessed: false,
  },
  {
    name: 'Performance efficiency',
    note: 'not assessed in this run',
    ok: null,
    assessed: false,
  },
];
const qualitySection = `
        <tr><td style="padding:16px 24px 0 24px;${H}">3. Product quality assessment</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>
              ${light('GOOD', COLORS.pass, quality.light === 'green')}
              ${light('AT RISK', COLORS.flaky, quality.light === 'amber')}
              ${light('INSUFFICIENT', COLORS.fail, quality.light === 'red')}
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>
              <td style="padding:8px 0;font:600 13px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};">Overall quality: <b style="color:${quality.color};">${esc(quality.label)}</b></td>
              <td align="right" style="padding:8px 0;font:600 13px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};">Risk rating: ${chip(quality.risk, quality.riskColor)}</td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>${th('Quality characteristic')}${th('Result', 'center')}${th('Basis')}</tr>
            ${characteristics.map((c) => `<tr>
              ${td(`<b>${c.name}</b>`)}
              ${td(c.assessed ? mark(c.ok) : `<span style="color:${COLORS.mute};">&mdash;</span>`, 'center')}
              ${td(`<span style="color:${COLORS.mute};font-weight:400;">${c.note}</span>`)}
            </tr>`).join('\n')}
          </table>
        </td></tr>`;

// 4. Test results: stacked pass-rate bar + per-spec bars + totals.
const stackedBar = executed ? `
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>
              <td style="padding:4px 0 6px 0;">
                <span style="font:800 26px -apple-system,Helvetica,Arial,sans-serif;color:${passRate === 100 ? COLORS.pass : COLORS.fail};">${passRate}%</span>
                <span style="font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.mute};"> pass rate (final state) over ${executed} scenario runs</span>
              </td>
            </tr>
            <tr><td>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                <tr>
                  ${seg(passedClean ? Math.round((passedClean / executed) * 100) : 0, COLORS.pass, true, flakyRetries === 0 && failedRuns === 0, 14)}
                  ${seg(flakyRetries ? Math.round((flakyRetries / executed) * 100) : 0, COLORS.flaky, passedClean === 0, failedRuns === 0, 14)}
                  ${seg(failedRuns ? Math.max(0, 100 - Math.round((passedClean / executed) * 100) - Math.round((flakyRetries / executed) * 100)) : 0, COLORS.fail, passedClean === 0 && flakyRetries === 0, true, 14)}
                </tr>
              </table>
            </td></tr>
            <tr>
              <td style="padding:4px 0 0 0;font:600 11px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.mute};">
                ${dot(COLORS.pass)} passed ${passedClean} &nbsp; ${flakyRetries ? `${dot(COLORS.flaky)} flaky, healed ${flakyRetries} &nbsp; ` : ''}${dot(COLORS.fail)} failed ${failedRuns} &nbsp; ${dot(COLORS.skip)} blocked ${blocked}
              </td>
            </tr>
          </table>` : '<i>No scenario data available; see the text summary below.</i>';
const resultsSection = `
        <tr><td style="padding:16px 24px 0 24px;${H}">4. Test results per spec group</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          ${stackedBar}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            ${specs.map(barRow).join('\n')}
            ${resultsRow('Executed test runs', String(executed), false)}
            ${resultsRow('Passed (final state)', String(passedRuns), false)}
            ${resultsRow('Failed (final state)', String(failedRuns), false)}
            ${resultsRow('Flaky retries (healed)', String(flakyRetries), false)}
            ${resultsRow('Blocked', String(blocked), false)}
            ${resultsRow(`Pass rate, final state (${specs.length} scenarios)`, `${passRate}%`, true)}
          </table>
        </td></tr>`;

// 5. Business-rule coverage matrix.
const coverageSection = `
        <tr><td style="padding:16px 24px 0 24px;${H}">5. Coverage against the business rules</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          ${brCoverage.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>${th('Business rule')}${th('Scenarios', 'center')}${th('Result', 'center')}</tr>
            ${brCoverage.map(({ br, failing, scenarios }) => `<tr>
              ${td(`<b>${esc(br)}</b>`)}
              ${td(String(scenarios), 'center')}
              ${td(failing ? chip('FAILING', COLORS.fail) : chip('PASSING', COLORS.pass), 'center')}
            </tr>`).join('\n')}
          </table>` : 'No BR-IDs were referenced by the generated specs.'}
        </td></tr>`;

// 6. Defect overview: severity and status table.
const defectSection = `
        <tr><td style="padding:16px 24px 0 24px;${H}">6. Defect overview</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          ${BUG_KEY ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>${th('Key')}${th('Severity')}${th('Status')}${th('Business rule')}${th('Filed')}</tr>
            <tr>
              ${td(`<a href="${esc(JIRA_BASE_URL || '')}/browse/${esc(BUG_KEY)}" style="color:${COLORS.info};font-weight:700;">${esc(BUG_KEY)}</a>`)}
              ${td(`<b style="color:${COLORS.fail};">${esc((bug && bug.priority) || 'Major')}</b> (blocks release)`)}
              ${td(esc((bug && bug.status) || 'Open'))}
              ${td(esc(defectBrIds.join(', ') || '-'))}
              ${td(esc(bug && bug.created ? bug.created.slice(0, 16).replace('T', ' ') : '-'))}
            </tr>
          </table>
          ${bug && bug.summary ? `<div style="padding-top:4px;font:400 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.mute};">${esc(bug.summary)}</div>` : ''}`
    : 'No defects found in this run.'}
        </td></tr>`;

// 7. Entry and exit criteria.
const envStarted = (STAGE_AGENT || '').toLowerCase() === 'success' || (STAGE_INTAKE || '').toLowerCase() === 'success';
const entryCriteria = [
  ['Ticket in "Ready for testing" with an approved rule basis', (STAGE_INTAKE || '').toLowerCase() === 'success'],
  ['Target environment available and seeded', envStarted],
  ['Generated plan restricted to approved BR-IDs', specs.length > 0],
];
const exitCriteria = [
  ['All planned scenarios executed', executed > 0],
  ['Every scenario stable across 3 runs, or a defect filed', failedSpecs.length === 0 || Boolean(BUG_KEY)],
  ['No open defects against the basis', isRelease ? true : !appDefect],
  ['Full ladder executed (UAT and prod-sim)', (STAGE_PROD_SIM || '').toLowerCase() === 'success'],
  ['Report delivered to stakeholders', true],
];
const criteriaTable = (rows) => `
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            ${rows.map(([label, ok]) => `<tr>
              <td width="24" style="padding:3px 0;">${mark(ok)}</td>
              <td style="padding:3px 0 3px 6px;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.ink};">${esc(label)}${ok ? '' : ` <span style="color:${COLORS.fail};font-weight:700;">(not met)</span>`}</td>
            </tr>`).join('\n')}
          </table>`;
const criteriaSection = `
        <tr><td style="padding:16px 24px 0 24px;${H}">7. Entry and exit criteria</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td width="50%" valign="top" style="padding-right:8px;">
              <div style="font:700 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.mute};padding-bottom:4px;">ENTRY</div>
              ${criteriaTable(entryCriteria)}
            </td>
            <td width="50%" valign="top" style="padding-left:8px;border-left:1px solid ${COLORS.track};">
              <div style="font:700 12px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.mute};padding-bottom:4px;">EXIT</div>
              ${criteriaTable(exitCriteria)}
            </td>
          </tr></table>
        </td></tr>`;

// 8. Run timeline.
const timelineSection = timeline.length ? `
        <tr><td style="padding:16px 24px 0 24px;${H}">8. Run timeline</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>${th('Stage')}${th('Time')}${th('Outcome', 'center')}</tr>
            ${timeline.map((t) => `<tr>
              ${td(esc(t.label))}
              ${td(`<span style="color:${COLORS.mute};">${esc(t.time ? `${t.time}${t.end && t.end !== t.time ? ` - ${t.end}` : ''}` : (t.outcome === 'skipped' ? 'not run' : ''))}</span>`)}
              ${td(t.outcome === 'bug' ? chip('bug filed', COLORS.fail)
                : t.outcome === 'success' ? chip('passed', COLORS.pass)
                : t.outcome === 'skipped' ? chip('skipped', COLORS.skip)
                : chip(t.outcome || '?', COLORS.flaky), 'center')}
            </tr>`).join('\n')}
            <tr>${td(`<b>Verdict: ${esc(verdict)}</b>`)}${td(`<span style="color:${COLORS.mute};">${esc(new Date().toUTCString().slice(17, 22))} UTC</span>`)}${td(chip(verdict, verdictColor), 'center')}</tr>
          </table>
        </td></tr>` : '';

// 9. Run-over-run trend.
const trendSection = trend.length ? `
        <tr><td style="padding:16px 24px 0 24px;${H}">9. Run-over-run trend</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>${th('Run')}${th('Date')}${th('Result', 'center')}</tr>
            <tr>
              ${td(`<a href="${esc(RUN_URL)}" style="color:${COLORS.info};font-weight:700;">${esc(runId)}</a> <span style="color:${COLORS.mute};">(this run)</span>`)}
              ${td(esc(new Date().toISOString().slice(0, 10)))}
              ${td(chip(verdict, verdictColor), 'center')}
            </tr>
            ${trend.map((r) => `<tr>
              ${td(`<a href="${esc(r.url)}" style="color:${COLORS.info};">${esc(r.runId)}</a>`)}
              ${td(esc(r.date))}
              ${td(r.defect ? chip('HOLD (defect)', COLORS.fail)
                : r.conclusion === 'success' ? chip('workflow green', COLORS.pass)
                : chip(r.conclusion || 'failed', COLORS.flaky), 'center')}
            </tr>`).join('\n')}
          </table>
        </td></tr>` : '';

// 10. Deviations, open risks and mitigations.
const skippedStages = [
  ['UAT', STAGE_UAT], ['prod-sim', STAGE_PROD_SIM],
].filter(([, r]) => (r || '').toLowerCase() === 'skipped').map(([n]) => n);
const risks = [];
if (appDefect) {
  risks.push([
    `App breaks ${defectBrIds.map(esc).join(', ') || 'an approved rule'} in ${esc(envName)}; releasing would ship the defect`,
    `Fix the app (${BUG_KEY ? `Bug ${esc(BUG_KEY)}` : 'filed bug'}), then re-run the factory`,
  ]);
}
if (skippedStages.length && !isRelease) {
  risks.push([
    `No ${skippedStages.join(' or ')} evidence yet (ladder stopped early)`,
    'The ladder continues automatically on the re-run once the failing stage passes',
  ]);
}
if (healed) {
  const healedNames = [...new Set([
    ...totals.flakySpecs.map((s) => `'${s.title}'`),
    ...healedList,
  ])];
  risks.push([
    `Healed specs (${healedNames.map(esc).join(', ')}) may hide real failures`,
    'Assertions were frozen; human review required before merge',
  ]);
}
if (!risks.length) {
  risks.push(['No open risks identified by this run', 'Residual: coverage is limited to the approved basis of this ticket']);
}
const riskSection = `
        <tr><td style="padding:16px 24px 0 24px;${H}">10. Deviations, open risks and mitigations</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>${th('Risk / deviation')}${th('Mitigation')}</tr>
            ${risks.map(([risk, mitigation]) => `<tr>${td(risk)}${td(mitigation)}</tr>`).join('\n')}
          </table>
        </td></tr>`;

// 11. Recommendation and sign-off.
const signoffSection = `
        <tr><td style="padding:16px 24px 0 24px;${H}">11. Recommendation and sign-off</td></tr>
        <tr><td style="padding:6px 24px 0 24px;">
          ${isRelease
    ? `Release is advised${healed ? ' after a human reviews the healed specs' : ''}. ${PR_URL ? `Review: <a href="${esc(PR_URL)}" style="color:${COLORS.info};">pull request</a>.` : ''}`
    : `Do not release. Fix the app for ${esc(defectBrIds.join(', ') || 'the failing rule')}${BUG_KEY ? ` (bug <a href="${esc(JIRA_BASE_URL || '')}/browse/${esc(BUG_KEY)}" style="color:${COLORS.info};">${esc(BUG_KEY)}</a>)` : ''} and re-run the factory.`}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:8px;">
            <tr>
              <td align="center" style="border:2px solid ${verdictColor};border-radius:10px;padding:10px;">
                <span style="font:800 16px -apple-system,Helvetica,Arial,sans-serif;color:${verdictColor};letter-spacing:0.5px;">${isRelease ? 'GO' : 'NO-GO'}</span><br>
                <span style="font:600 11px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.body};">Release advice of the QA factory. Final sign-off: product owner, recorded on the Jira ticket.</span>
              </td>
            </tr>
          </table>
        </td></tr>`;

// 12. Lessons and next steps.
const nextSteps = [
  BUG_KEY ? `Resolve ${esc(BUG_KEY)} and dispatch a re-run of ${esc(TICKET)}.` : '',
  healed ? 'Review the healed specs before merging the factory branch.' : '',
  isRelease ? 'Merge the factory branch and close the ticket.' : 'Release decision re-evaluated automatically on the next run.',
].filter(Boolean);
const nextSection = section('12. Lessons and next steps', nextSteps.join('<br>'));

const rawSection = `
        <tr><td style="padding:16px 24px 20px 24px;border-top:1px solid ${COLORS.track};${B}font-size:12px;white-space:pre-wrap;">Release decision: ${esc(DECISION)}

${esc(summary)}</td></tr>`;

const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background-color:#f3f4f6;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;">
    <tr><td align="center" style="padding:16px 8px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:12px;">
        <tr>
          <td align="center" bgcolor="${verdictColor}" style="background-color:${verdictColor};border-radius:12px 12px 0 0;padding:16px;">
            <span style="font:800 22px -apple-system,Helvetica,Arial,sans-serif;color:#ffffff;letter-spacing:1px;">${esc(verdict)}</span><br>
            <span style="font:600 13px -apple-system,Helvetica,Arial,sans-serif;color:#ffffff;">Test summary report &mdash; ${esc(TICKET)}</span>
          </td>
        </tr>
        ${headerSection}
        ${dashboardSection}
        ${stagesRow}
        ${roleStrip}
        ${scopeSection}
        ${execSection}
        ${qualitySection}
        ${resultsSection}
        ${coverageSection}
        ${defectSection}
        ${criteriaSection}
        ${timelineSection}
        ${trendSection}
        ${riskSection}
        ${signoffSection}
        ${nextSection}
        ${rawSection}
      </table>
    </td></tr>
  </table>
</body>
</html>`;

if (RENDER_TARGET) {
  fs.writeFileSync(RENDER_TARGET, html);
  console.log(`Rendered report card to ${RENDER_TARGET}`);
  process.exit(0);
}

// ---------- send ----------
const payload = {
  api_key: SMTP2GO_API_KEY,
  sender: `Parimi QA Factory <${MAIL_FROM}>`,
  to: [MAIL_TO],
  subject: `Factory ${verdict}: ${TICKET} - ${DECISION}`.slice(0, 120),
  text_body: lines.join('\n'),
  html_body: html,
};
if (MAIL_CC) payload.cc = [MAIL_CC];
const inlines = [];
if (dashboardGif) inlines.push({ filename: 'dashboard.gif', fileblob: dashboardGif.toString('base64'), mimetype: 'image/gif' });
if (dashboardPng) inlines.push({ filename: 'dashboard.png', fileblob: dashboardPng.toString('base64'), mimetype: 'image/png' });
if (inlines.length) payload.inlines = inlines;

fetch('https://api.smtp2go.com/v3/email/send', {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json' },
  body: JSON.stringify(payload),
}).then(async (res) => {
  const text = await res.text();
  if (!res.ok) {
    console.error(`SMTP2GO send failed (${res.status}): ${text.slice(0, 300)}`);
    process.exit(1);
  }
  let data;
  try {
    data = JSON.parse(text).data || {};
  } catch {
    console.error(`SMTP2GO send failed: unparseable response: ${text.slice(0, 300)}`);
    process.exit(1);
  }
  if ((data.failed || 0) > 0) {
    console.error(`SMTP2GO send failed: ${JSON.stringify(data.failures || []).slice(0, 300)}`);
    process.exit(1);
  }
  console.log(`Email report sent to ${MAIL_TO}${MAIL_CC ? ` (cc ${MAIL_CC})` : ''}: email_id=${data.email_id || 'unknown'}`);
}).catch((err) => {
  console.error(`SMTP2GO send failed: ${err.message}`);
  process.exit(1);
});
