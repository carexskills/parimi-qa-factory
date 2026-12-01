// Collect extra context for the stakeholder email card: the run timeline
// (per-stage times from the GitHub jobs API, plus the Jira Bug's filed time)
// and the run-over-run trend (recent factory runs, marking a past defect run
// when the filed Bug's description names it). Best-effort: every lookup falls
// back to an empty file so the email renders with whatever is available.
//
// Env:
//   GH_TOKEN (or GITHUB_TOKEN) - repo token, actions:read
//   GH_REPOSITORY              - owner/repo (automatic in Actions)
//   RUN_URL                    - this run's URL (the run id is parsed from it)
//   BUG_KEY                    - optional filed Bug key (app-defect runs)
//   JIRA_BASE_URL/JIRA_EMAIL/JIRA_API_TOKEN_WRITE - optional, for the Bug time
//   OUT_DIR                    - where timeline.json/trend.json/bug.json go (default reports/)
const fs = require('node:fs');
const path = require('node:path');

const {
  GH_TOKEN, GITHUB_TOKEN, GH_REPOSITORY, RUN_URL,
  BUG_KEY, JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN_WRITE,
} = process.env;
const OUT_DIR = process.env.OUT_DIR || 'reports';
const token = GH_TOKEN || GITHUB_TOKEN || '';
const runId = (String(RUN_URL || '').match(/runs\/(\d+)/) || [])[1] || '';

const write = (name, data) => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, name), JSON.stringify(data, null, 2));
};

async function gh(apiPath) {
  if (!token || !GH_REPOSITORY) return null;
  const res = await fetch(`https://api.github.com/repos/${GH_REPOSITORY}${apiPath}`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
  });
  if (!res.ok) return null;
  return res.json();
}

async function jira(apiPath) {
  if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN_WRITE) return null;
  const res = await fetch(`${JIRA_BASE_URL.replace(/\/$/, '')}${apiPath}`, {
    headers: {
      authorization: `Basic ${Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN_WRITE}`).toString('base64')}`,
      accept: 'application/json',
    },
  });
  if (!res.ok) return null;
  return res.json();
}

const hm = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`;
};

async function main() {
  // Bug details (created time, status) and the defect run it names.
  let bug = null;
  if (BUG_KEY) {
    const issue = await jira(`/rest/api/3/issue/${encodeURIComponent(BUG_KEY)}?fields=summary,created,status,priority,description`);
    if (issue) {
      const text = JSON.stringify(issue.fields.description || '');
      const defectRun = (text.match(/runs\/(\d+)/) || [])[1] || '';
      bug = {
        key: BUG_KEY,
        summary: issue.fields.summary || '',
        created: issue.fields.created || '',
        status: (issue.fields.status && issue.fields.status.name) || 'Open',
        priority: (issue.fields.priority && issue.fields.priority.name) || 'Major',
        defect_run: defectRun,
      };
    }
  }
  write('bug.json', bug || (BUG_KEY ? { key: BUG_KEY } : null));

  // Timeline from this run's jobs, plus a duration meta for the KPI tile.
  const timeline = [];
  const meta = { runId, started_at: '', finished_at: '', duration_min: null };
  if (runId) {
    const jobs = await gh(`/actions/runs/${runId}/jobs?per_page=50`);
    const starts = [];
    const ends = [];
    for (const job of (jobs && jobs.jobs) || []) {
      if (job.started_at) starts.push(job.started_at);
      if (job.completed_at) ends.push(job.completed_at);
      const name = job.name;
      if (!['intake', 'preview', 'agent', 'uat', 'prod-sim'].includes(name)) continue;
      const label = {
        intake: 'Intake: ticket claimed from Jira',
        preview: 'Preview: smoke environment',
        agent: 'Agent: plan, spec generation, tests',
        uat: 'UAT: full suite',
        'prod-sim': 'Prod-sim: readonly checks',
      }[name];
      const skipped = job.conclusion === 'skipped';
      timeline.push({
        label,
        time: skipped ? '' : hm(job.started_at),
        end: skipped ? '' : hm(job.completed_at),
        outcome: skipped ? 'skipped' : job.conclusion || job.status,
      });
    }
    starts.sort();
    ends.sort();
    meta.started_at = starts[0] || '';
    meta.finished_at = ends[ends.length - 1] || '';
    if (meta.started_at && meta.finished_at) {
      meta.duration_min = Math.max(1, Math.round((new Date(meta.finished_at) - new Date(meta.started_at)) / 60000));
    }
  }
  write('meta.json', meta);
  if (bug && bug.created) {
    timeline.push({ label: `Defect confirmed; Bug ${bug.key} filed`, time: hm(bug.created), end: '', outcome: 'bug' });
  }
  write('timeline.json', timeline);

  // Trend: recent factory runs, newest first. Only EARLIER runs of the
  // factory workflow itself: the workflow_id query parameter is not always
  // honoured, and ci.yml/docker.yml/pages-redeploy runs otherwise leak in
  // (run 46628160586's email listed newer ci/docker runs as "trend").
  const trend = [];
  const runs = await gh(`/actions/runs?workflow_id=factory.yml&per_page=30`);
  for (const run of (runs && runs.workflow_runs) || []) {
    if (String(run.id) === runId) continue; // this run is the report's subject
    if (run.path && run.path !== '.github/workflows/factory.yml') continue;
    if (runId && Number(run.id) > Number(runId)) continue; // never list newer runs
    if (!run.conclusion) continue; // still running: not a result yet
    if (trend.length >= 5) break;
    trend.push({
      runId: String(run.id),
      url: run.html_url,
      date: run.created_at ? run.created_at.slice(0, 10) : '',
      conclusion: run.conclusion || run.status,
      defect: bug && bug.defect_run === String(run.id),
    });
  }
  write('trend.json', trend);

  console.log(`report context: timeline=${timeline.length} trend=${trend.length} bug=${bug ? bug.key : 'none'}`);
}

main().catch((err) => {
  console.log(`report context collection failed softly: ${err.message}`);
  write('timeline.json', []);
  write('trend.json', []);
  write('bug.json', null);
});
