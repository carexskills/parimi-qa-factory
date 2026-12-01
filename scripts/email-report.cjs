// Email the factory run report through SMTP2GO's transactional API.
// No SDK: one HTTPS POST so the workflow needs nothing installed.
//
// Env:
//   SMTP2GO_API_KEY - SMTP2GO API key (repo secret; step no-ops without it)
//   MAIL_FROM       - verified SMTP2GO sender address
//   MAIL_TO         - primary recipient
//   MAIL_CC         - optional CC recipient
//   TICKET, RUN_URL, DECISION, SUMMARY_FILE, PR_URL (optional), BUG_KEY (optional)
const fs = require('node:fs');

const { SMTP2GO_API_KEY, MAIL_FROM, MAIL_TO, MAIL_CC, TICKET, RUN_URL, DECISION, SUMMARY_FILE, PR_URL, BUG_KEY } = process.env;

if (!SMTP2GO_API_KEY) {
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

const payload = {
  api_key: SMTP2GO_API_KEY,
  sender: `Parimi QA Factory <${MAIL_FROM}>`,
  to: [MAIL_TO],
  subject: `Factory ${DECISION.split(':')[0]}: ${TICKET}`,
  text_body: lines.join('\n'),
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
