import { REPO } from '../cli/version.mjs';

function workflow(path) {
  if (path === '.github/workflows/ci.yml') return 'CI';
  if (path === '.github/workflows/submissions.yml') return 'Submission feedback';
  return 'Workflow';
}

// Only display short, plain labels in the Actions log and Markdown summary.
function label(value) {
  return (
    String(value ?? '')
      .replace(/[^a-zA-Z0-9 ._()/,-]/g, ' ')
      .trim()
      .slice(0, 100) || 'unknown'
  );
}

function state(item) {
  return item.status === 'completed' ? label(item.conclusion) : label(item.status).replaceAll('_', ' ');
}

const positiveId = (n) => Number.isSafeInteger(n) && n > 0;

async function describeRun(api, run) {
  const title = workflow(run.path) + ' ' + state(run);
  const unavailable = ' (job details unavailable)';
  if (!positiveId(run.id) || !positiveId(run.run_attempt)) return title + unavailable;
  // Never attribute a different attempt's jobs to this result, even during a retry.
  const attempt = 'actions/runs/' + run.id + '/attempts/' + run.run_attempt;
  const link = ' https://github.com/' + REPO + '/' + attempt;
  try {
    const result = await api(attempt + '/jobs?per_page=100');
    const jobs = result.jobs.filter(
      (job) => job.status !== 'completed' || !['skipped', 'success'].includes(job.conclusion),
    );
    const names = jobs.map((job) => label(job.name) + ' (' + state(job) + ')');
    if (result.total_count > result.jobs.length) names.push('additional jobs in the run');
    return title + (names.length ? ' — ' + names.join(', ') : unavailable) + link;
  } catch {
    // A missing job list must preserve the original failure and its run link.
    return title + unavailable + link;
  }
}

export async function explainChecks(pr, api, current, missing) {
  const stopped = current.filter((run) => run.status === 'completed' && run.conclusion !== 'success');
  const waiting = current.filter((run) => run.status !== 'completed');
  const issues = [...stopped, ...waiting];
  const details = await Promise.all(issues.slice(0, 3).map((run) => describeRun(api, run)));
  if (issues.length > 3) details.push('See the PR for the remaining checks.');
  for (const path of missing) details.push(workflow(path) + ' has no matching run.');
  const problem = stopped.length ? 'Unsuccessful PR checks' : 'Checks did not finish in time';
  const action = stopped.length
    ? 'Review the affected checks. Fix failures or rerun cancelled checks on the PR.'
    : 'Wait for the missing or pending PR checks to finish.';
  return [
    problem + ' on PR #' + pr.number + '.',
    ...details,
    action +
      ' Once all checks pass, start a new Prepare ECU release run on main to resume. Do not rerun the old preparation job.',
  ].join('\n\n');
}
