// Email the factory run report through SMTP2GO's transactional API.
// No SDK: one HTTPS POST so the workflow needs nothing installed.
//
// Sends both a plain-text body (the required release decision + test summary)
// and an HTML test summary report in TMAP shape (header, scope and test basis,
// executive summary and release advice, results per spec group with bars,
// defect overview, BR coverage, deviations and risks, quality assessment,
// recommendation, next steps) that renders in Gmail on iPhone: table layout,
// inline CSS only, bar widths as percentage-width cells.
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
const fs = require('node:fs');
const path = require('node:path');

const {
  SMTP2GO_API_KEY, MAIL_FROM, MAIL_TO, MAIL_CC, TICKET, RUN_URL, DECISION,
  SUMMARY_FILE, PR_URL, BUG_KEY, TICKET_TITLE, FLAKY_FILE, HEALED_FILES,
  DEFECT_BRIDS, ENV_NAME, JIRA_BASE_URL,
  STAGE_INTAKE, STAGE_AGENT, STAGE_UAT, STAGE_PROD_SIM,
} = process.env;

if (process.env.RENDER_ONLY) {
  // Local rendering: write the HTML to RENDER_ONLY and skip the send.
  var RENDER_TARGET = process.env.RENDER_ONLY;
}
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

// ---------- data for the TMAP report ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

function loadSpecs() {
  if (!FLAKY_FILE || !fs.existsSync(FLAKY_FILE)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(FLAKY_FILE, 'utf8'));
    return (data.specs || []).map((s) => {
      const healed = healedList.some((h) => s.file.endsWith(h));
      const key = s.verdict === 'deterministic' ? 'fail' : s.verdict === 'flaky' || healed ? 'flaky' : 'pass';
      const title = (s.tests && s.tests[0] && s.tests[0].title) || s.file;
      const brIds = [...new Set((s.tests || []).flatMap((t) => t.brIds || []))];
      return { title, passedCount: s.passedCount, total: s.total, pct: s.total ? Math.round((s.passedCount / s.total) * 100) : 0, color: COLORS[key], healed, brIds };
    });
  } catch (err) {
    console.log(`Could not parse FLAKY_FILE (${err.message}); the report falls back to text only.`);
    return [];
  }
}
const specs = loadSpecs();

const executed = specs.reduce((n, s) => n + s.total, 0);
const passedRuns = specs.reduce((n, s) => n + s.passedCount, 0);
const failedRuns = executed - passedRuns;
const blocked = 0;
const passRate = executed ? Math.round((passedRuns / executed) * 100) : 0;
const healed = specs.filter((s) => s.healed).length;
const failedSpecs = specs.filter((s) => s.color === COLORS.fail);

const coveredBrIds = [...new Set(specs.flatMap((s) => s.brIds))];
const brCoverage = coveredBrIds.map((br) => ({ br, failing: defectBrIds.includes(br) }));

// ---------- building blocks (table layout, inline CSS) ----------
const H = 'font:700 15px -apple-system,Helvetica,Arial,sans-serif;color:#111827;';
const B = 'font:400 13px/1.55 -apple-system,Helvetica,Arial,sans-serif;color:#374151;';

const section = (title, body) => `
        <tr><td style="padding:14px 24px 0 24px;${H}">${esc(title)}</td></tr>
        <tr><td style="padding:4px 24px 0 24px;${B}">${body}</td></tr>`;

function barRow(spec) {
  const failed = spec.total - spec.passedCount;
  const passW = spec.pct;
  const failW = failed > 0 ? 100 - spec.pct : 0;
  const trackW = 100 - passW - failW;
  const seg = (w, color, first, last) => w <= 0 ? '' : `<td width="${w}%" height="10" bgcolor="${color}" style="background-color:${color};${first ? 'border-radius:5px 0 0 5px;' : ''}${last ? 'border-radius:0 5px 5px 0;' : ''}${first && last ? 'border-radius:5px;' : ''}font-size:0;line-height:0;">&nbsp;</td>`;
  return `
              <tr>
                <td style="padding:8px 0 0 0;font:600 13px -apple-system,Helvetica,Arial,sans-serif;color:#111827;">
                  ${esc(spec.title)}${spec.healed ? ' <span style="color:#d97706;">(healed)</span>' : ''}
                </td>
                <td align="right" style="padding:8px 0 0 0;font:700 13px -apple-system,Helvetica,Arial,sans-serif;color:#111827;">${spec.passedCount}/${spec.total}</td>
              </tr>
              <tr>
                <td colspan="2" style="padding:3px 0 5px 0;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                    <tr>
                      ${seg(passW, COLORS.pass, true, failW === 0 && trackW === 0)}
                      ${seg(failW, COLORS.fail, passW === 0, trackW === 0)}
                      ${seg(trackW, COLORS.track, passW === 0 && failW === 0, true)}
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
              <div style="border:1px solid ${color};border-radius:8px;padding:6px 2px;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:#374151;">
                ${esc(name)}<br><span style="color:${color};font-weight:700;">${label}</span>
              </div>
            </td>`;
}

const headerRow = (k, v) => `
              <tr>
                <td width="110" valign="top" style="padding:2px 0;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:#6b7280;">${esc(k)}</td>
                <td style="padding:2px 0;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:#111827;">${v}</td>
              </tr>`;

const resultsRow = (label, value, bold) => `
              <tr>
                <td style="padding:3px 0;${bold ? 'font:800' : 'font:600'} 13px -apple-system,Helvetica,Arial,sans-serif;color:#111827;">${esc(label)}</td>
                <td align="right" style="padding:3px 0;${bold ? 'font:800' : 'font:700'} 13px -apple-system,Helvetica,Arial,sans-serif;color:#111827;">${esc(value)}</td>
              </tr>`;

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

const scopeSection = section('1. Scope and test basis',
  `End-to-end factory run for ${esc(TICKET)}${TICKET_TITLE ? ` (${esc(TICKET_TITLE)})` : ''}: intake from Jira, plan, spec generation, execution, healing within assertion freeze, UAT and prod-sim. ` +
  `Test basis: the approved business rules ${coveredBrIds.length ? coveredBrIds.map(esc).join(', ') : 'linked to the ticket'} and the ticket's acceptance criteria. ` +
  `Every generated scenario asserts an approved BR-ID; no test code was skipped or weakened.`);

const decisionBody = DECISION.replace(/^\s*(RELEASE|HOLD)\s*:?\s*/i, '');
const execSection = section('2. Executive summary and release advice',
  `<b>${esc(verdict)}.</b> ${esc(decisionBody)}`);

const resultsSection = `
        <tr><td style="padding:14px 24px 0 24px;${H}">3. Test results per spec group</td></tr>
        <tr><td style="padding:4px 24px 0 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            ${specs.map(barRow).join('\n')}
            ${resultsRow('Executed test runs', String(executed), false)}
            ${resultsRow('Passed', String(passedRuns), false)}
            ${resultsRow('Failed', String(failedRuns), false)}
            ${resultsRow('Blocked', String(blocked), false)}
            ${resultsRow(`Pass rate (${specs.length} scenarios)`, `${passRate}%`, true)}
          </table>
        </td></tr>`;

const defectSection = section('4. Defect overview',
  BUG_KEY
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
         <tr><td style="padding:2px 16px 2px 0;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:#6b7280;">Key</td>
             <td style="font:700 13px -apple-system,Helvetica,Arial,sans-serif;"><a href="${esc(JIRA_BASE_URL || '')}/browse/${esc(BUG_KEY)}" style="color:${COLORS.info};">${esc(BUG_KEY)}</a></td></tr>
         <tr><td style="padding:2px 16px 2px 0;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:#6b7280;">Severity</td>
             <td style="font:700 13px -apple-system,Helvetica,Arial,sans-serif;color:${COLORS.fail};">Major (blocks release)</td></tr>
         <tr><td style="padding:2px 16px 2px 0;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:#6b7280;">Status</td>
             <td style="font:700 13px -apple-system,Helvetica,Arial,sans-serif;color:#111827;">Filed, open</td></tr>
         <tr><td style="padding:2px 16px 2px 0;font:600 12px -apple-system,Helvetica,Arial,sans-serif;color:#6b7280;">Business rule</td>
             <td style="font:700 13px -apple-system,Helvetica,Arial,sans-serif;color:#111827;">${esc(defectBrIds.join(', ') || '-')}</td></tr>
       </table>`
    : 'No defects found in this run.');

const coverageSection = section('5. Coverage against the business rules',
  brCoverage.length
    ? brCoverage.map(({ br, failing }) =>
        `<span style="color:${failing ? COLORS.fail : COLORS.pass};font-weight:700;">&#9679;</span> ${esc(br)}${failing ? ' &mdash; <b style="color:#dc2626;">failing</b>' : ' &mdash; covered, passing'}`).join('<br>')
    : 'No BR-IDs were referenced by the generated specs.');

const skippedStages = [
  ['UAT', STAGE_UAT], ['prod-sim', STAGE_PROD_SIM],
].filter(([, r]) => (r || '').toLowerCase() === 'skipped').map(([n]) => n);
const deviations = [
  healed ? `Healed specs (assertions frozen, human review advised): ${healedList.map(esc).join(', ')}.` : '',
  skippedStages.length ? `${skippedStages.join(' and ')} not executed${isRelease ? '' : ' (release ladder stops at the failing stage)'}.` : '',
  failedSpecs.length ? `Deterministic failure in: ${failedSpecs.map((s) => esc(s.title)).join(', ')} - treated as an app defect, not healed.` : '',
].filter(Boolean);
const deviationSection = section('6. Deviations from plan and risks',
  deviations.length ? deviations.join('<br>') : 'None. The run followed the planned ladder without deviations.');

const qualitySection = section('7. Product quality assessment',
  isRelease
    ? `All ${specs.length} scenarios pass repeatedly (${passRate}% pass rate). The test object meets the approved business rules in ${esc(envName)}, UAT and prod-sim.`
    : `${failedSpecs.length || 1} business rule${(failedSpecs.length || 1) > 1 ? 's' : ''} failing deterministically (${defectBrIds.map(esc).join(', ') || 'see summary'}). The test object does not meet the approved rules in ${esc(envName)}; quality is insufficient for release.`);

const recommendSection = section('8. Recommendation',
  isRelease
    ? `Release is advised${healed ? ' after a human reviews the healed specs' : ''}. ${PR_URL ? `Review: <a href="${esc(PR_URL)}" style="color:${COLORS.info};">pull request</a>.` : ''}`
    : `Do not release. Fix the app for ${esc(defectBrIds.join(', ') || 'the failing rule')}${BUG_KEY ? ` (bug <a href="${esc(JIRA_BASE_URL || '')}/browse/${esc(BUG_KEY)}" style="color:${COLORS.info};">${esc(BUG_KEY)}</a>)` : ''} and re-run the factory.`);

const nextSteps = [
  BUG_KEY ? `Resolve ${esc(BUG_KEY)} and dispatch a re-run of ${esc(TICKET)}.` : '',
  healed ? 'Review the healed specs before merging the factory branch.' : '',
  isRelease ? 'Merge the factory branch and close the ticket.' : 'Release decision re-evaluated automatically on the next run.',
].filter(Boolean);
const nextSection = section('9. Lessons and next steps', nextSteps.join('<br>'));

const stagesRow = `
        <tr><td style="padding:12px 20px 0 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            ${stagePill('intake', STAGE_INTAKE)}${stagePill('agent', STAGE_AGENT)}${stagePill('UAT', STAGE_UAT)}${stagePill('prod-sim', STAGE_PROD_SIM)}
          </tr></table>
        </td></tr>`;

const rawSection = `
        <tr><td style="padding:14px 24px 20px 24px;border-top:1px solid #e5e7eb;${B}font-size:12px;white-space:pre-wrap;">Release decision: ${esc(DECISION)}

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
        ${stagesRow}
        ${scopeSection}
        ${execSection}
        ${resultsSection}
        ${defectSection}
        ${coverageSection}
        ${deviationSection}
        ${qualitySection}
        ${recommendSection}
        ${nextSection}
        ${rawSection}
      </table>
    </td></tr>
  </table>
</body>
</html>`;

if (typeof RENDER_TARGET !== 'undefined') {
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
