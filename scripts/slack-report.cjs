// Post the factory run report to Slack. Mirrors the email: verdict header,
// dashboard image, one line per stakeholder role, and the links.
//
// Credentials: SLACK_BOT_TOKEN (xoxb with chat:write + files:write; uploads
// the dashboard image directly) wins over SLACK_WEBHOOK_URL (incoming
// webhook; image blocks pull the dashboard from the public Pages URL, so the
// webhook path needs SITE_URL). Neither is ever printed: the script reports
// only the Slack API's ok flag and error code.
//
// Env:
//   SLACK_BOT_TOKEN  - optional bot token (preferred)
//   SLACK_CHANNEL    - channel id for the bot token path (default C0CN52URVG9)
//   SLACK_WEBHOOK_URL- optional incoming webhook URL (fallback)
//   TICKET, TICKET_TITLE, RUN_URL, DECISION, BUG_KEY (optional)
//   FLAKY_FILE, DEFECT_BRIDS, STAGE_INTAKE/AGENT/UAT/PROD_SIM
//   SITE_URL        - public Pages base (https://<org>.github.io/<repo>), for
//                     webhook image blocks + the Allure/dashboard links
//   DASHBOARD_FILE  - PNG for the bot-upload path (default reports/dashboard.png)
//   GIF_FILE        - GIF for the bot-upload path (optional, preferred image)
const fs = require('node:fs');

const {
  SLACK_BOT_TOKEN, SLACK_CHANNEL, SLACK_WEBHOOK_URL, SITE_URL,
  TICKET, TICKET_TITLE, RUN_URL, DECISION, BUG_KEY,
  FLAKY_FILE, DEFECT_BRIDS, STAGE_INTAKE, STAGE_AGENT, STAGE_UAT, STAGE_PROD_SIM,
  DASHBOARD_FILE, GIF_FILE,
} = process.env;

// SLACK_DRYRUN=1 prints the exact message JSON instead of posting: local
// verification of the canonical numbers without touching the channel.
if (process.env.SLACK_DRYRUN !== '1' && !SLACK_BOT_TOKEN && !SLACK_WEBHOOK_URL) {
  console.log('No SLACK_BOT_TOKEN or SLACK_WEBHOOK_URL set; skipping the Slack report.');
  process.exit(0);
}
for (const [name, value] of Object.entries({ TICKET, RUN_URL, DECISION })) {
  if (!value) {
    console.error(`${name} must be set.`);
    process.exit(2);
  }
}

const readJson = (file, fallback) => {
  if (!file || !fs.existsSync(file)) return fallback;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
};

const verdict = DECISION.split(':')[0].trim().toUpperCase();
const isRelease = verdict === 'RELEASE';

// Canonical totals: the same numbers the dashboard and email show
// (scripts/report-totals.cjs). First-window wobbles a RELEASE re-proved
// green are reported as healed flaky retries, never as failures.
const { computeTotals } = require('./report-totals.cjs');
const totals = computeTotals(readJson(FLAKY_FILE, null), { isRelease });
const specs = totals.specs;
const executed = totals.executed;
const passedRuns = totals.passedFinal;
const failedRuns = totals.failedFinal;
const flakyRetries = totals.flakyRetries;
const defectBrIds = (() => { try { return JSON.parse(DEFECT_BRIDS || '[]'); } catch { return []; } })();
const brIds = [...new Set(specs.flatMap((s) => s.brIds || []))];
const failingBr = brIds.filter((b) => defectBrIds.includes(b));
const emoji = isRelease ? ':white_check_mark:' : ':no_entry:';
const decisionBody = DECISION.replace(/^\s*(RELEASE|HOLD)\s*:?\s*/i, '');
const runId = (RUN_URL.match(/runs\/(\d+)/) || [])[1] || RUN_URL;
const channel = SLACK_CHANNEL || 'C0CN52URVG9';
const site = (SITE_URL || '').replace(/\/$/, '');

const stage = (name, r) => `${name} ${(r || '').toLowerCase() === 'success' ? ':white_check_mark:' : (r || '').toLowerCase() === 'failure' ? ':x:' : ':black_right_pointing_double_triangle_with_vertical_bar:'}`;

const roleLines = [
  `:bar_chart: *Director / manager* — *${verdict}*. ${decisionBody}`,
  `:clipboard: *Product owner* — business rules ${brIds.length - failingBr.length}/${brIds.length} passing${failingBr.length ? `, *${failingBr.join(', ')} failing*` : ''}.`,
  `:wrench: *Developer* — ${BUG_KEY ? `bug *${BUG_KEY}* filed for ${defectBrIds.join(', ') || 'a failing rule'}; per-step evidence and trace in the Allure report.` : 'no failing assertions in this run.'}`,
  `:mag: *Tester* — ${passedRuns}/${executed} runs passed in the final state, ${failedRuns} failed across ${specs.length} scenarios${flakyRetries ? `; ${totals.flakyNote}` : ''}; ${BUG_KEY ? '1 defect' : 'no defects'}. Steps and screenshots: Allure.`,
];

const linkLine = [
  `<${RUN_URL}|run ${runId}>`,
  site ? `<${site}/allure/|Allure report with per-step screenshots>` : '',
  site ? `<${site}/|animated dashboard>` : '',
  BUG_KEY ? `Bug *${BUG_KEY}*` : '',
].filter(Boolean).join('  •  ');

function blocks(imageUrl) {
  const out = [
    { type: 'header', text: { type: 'plain_text', text: `${emoji} ${verdict} — QA Factory run on ${TICKET}`, emoji: true } },
    { type: 'section', text: { type: 'mrkdwn', text: `*${TICKET}${TICKET_TITLE ? ` — ${TICKET_TITLE}` : ''}*\n${decisionBody}` } },
  ];
  if (imageUrl) {
    out.push({ type: 'image', image_url: imageUrl, alt_text: `Dashboard: ${verdict}, ${passedRuns}/${executed} passed in the final state` });
  }
  out.push(
    { type: 'section', text: { type: 'mrkdwn', text: roleLines.join('\n') } },
    { type: 'context', elements: [{ type: 'mrkdwn', text: [stage('intake', STAGE_INTAKE), stage('agent', STAGE_AGENT), stage('UAT', STAGE_UAT), stage('prod-sim', STAGE_PROD_SIM)].join('  ') }] },
    { type: 'section', text: { type: 'mrkdwn', text: linkLine } },
  );
  return out;
}

async function postWithBotToken() {
  // files.getUploadURLExternal -> upload bytes -> files.completeUploadExternal
  const imagePath = GIF_FILE && fs.existsSync(GIF_FILE) ? GIF_FILE
    : DASHBOARD_FILE && fs.existsSync(DASHBOARD_FILE) ? DASHBOARD_FILE : null;
  const headers = { authorization: `Bearer ${SLACK_BOT_TOKEN}` };
  let fileId = null;
  if (imagePath) {
    const bytes = fs.readFileSync(imagePath);
    const filename = imagePath.endsWith('.gif') ? 'dashboard.gif' : 'dashboard.png';
    const urlRes = await fetch(`https://slack.com/api/files.getUploadURLExternal?filename=${filename}&length=${bytes.length}`, { headers });
    const urlData = await urlRes.json();
    if (urlData.ok) {
      const form = new FormData();
      form.append('filename', filename);
      form.append('file', new Blob([bytes]), filename);
      await fetch(urlData.upload_url, { method: 'POST', body: form });
      const doneRes = await fetch('https://slack.com/api/files.completeUploadExternal', {
        method: 'POST',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({ files: [{ id: urlData.file_id, title: `QA Factory ${TICKET} run ${runId}` }], channel_id: channel }),
      });
      const done = await doneRes.json();
      if (done.ok) fileId = urlData.file_id;
    }
  }
  const body = { channel, text: `${verdict} — QA Factory run on ${TICKET}: ${decisionBody}`, blocks: blocks(null) };
  if (fileId) body.blocks.splice(2, 0, { type: 'image', slack_file: { id: fileId }, alt_text: `Dashboard: ${verdict}` });
  const res = await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`chat.postMessage: ${data.error}`);
  return `bot token, ts=${data.ts}`;
}

async function postWithWebhook() {
  const imageUrl = site ? `${site}/dashboard.gif` : '';
  const res = await fetch(SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: `${verdict} — QA Factory run on ${TICKET}: ${decisionBody}`, blocks: blocks(imageUrl) }),
  });
  if (!res.ok) throw new Error(`webhook: HTTP ${res.status}`);
  return 'webhook';
}

if (process.env.SLACK_DRYRUN === '1') {
  const site0 = (SITE_URL || '').replace(/\/$/, '');
  console.log(JSON.stringify(blocks(site0 ? `${site0}/dashboard.gif` : ''), null, 2));
} else (async () => {
  try {
    const how = SLACK_BOT_TOKEN ? await postWithBotToken() : await postWithWebhook();
    console.log(`Slack report posted via ${how}.`);
  } catch (err) {
    console.error(`Slack report failed: ${err.message}`);
    process.exit(1);
  }
})();
