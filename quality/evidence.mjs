import { REPO } from '../cli/version.mjs';

// Keep this list aligned with the required checks, even if a matrix job disappears.
const platforms = ['ubuntu-latest', 'macos-latest', 'windows-latest'];
const tests = platforms.flatMap((os) => [22, 24].map((node) => 'Tests (' + os + ', Node ' + node + ')'));
const lifecycle = platforms.map((os) => 'distribution / lifecycle (' + os + ')');

// Reopening a PR can create a second CI run on the same head. A retry of
// the original run has the same ID and is handled by restoreSteps instead.
function olderCancellation(pr, previous, run) {
  const ids = [previous.id, previous.workflow_id, previous.run_number, run.run_number];
  const prefix = 'CI · PR #' + pr.number + ' · ';
  return (
    ids.every((id) => Number.isSafeInteger(id) && id > 0) &&
    previous.id !== run.id &&
    previous.workflow_id === run.workflow_id &&
    previous.run_number < run.run_number &&
    previous.display_title?.startsWith(prefix) &&
    run.display_title?.startsWith(prefix) &&
    Date.parse(previous.created_at) <= Date.parse(previous.updated_at)
  );
}

async function confirmedReopen(pr, previous, run, feedback, api) {
  if (!olderCancellation(pr, previous, run)) return false;
  // Require GitHub's PR event, not just a title or the order of the run list.
  const events = await api('issues/' + pr.number + '/events?per_page=100');
  if (!Array.isArray(events) || events.length >= 100) return false;
  const reopened = events.filter((event) => event.event === 'reopened');
  if (reopened.length !== 1) return false;
  const at = Date.parse(reopened[0].created_at);
  const prefix = 'Feedback · PR #' + pr.number + ' · reopened · ';
  return (
    Date.parse(previous.updated_at) < at &&
    at <= Date.parse(run.created_at) &&
    feedback.some((item) => item.display_title?.startsWith(prefix) && at <= Date.parse(item.created_at))
  );
}

async function passedRuns(pr, api, sourceRepo) {
  const result = await api('actions/runs?event=pull_request&head_sha=' + pr.head.sha + '&per_page=100');
  if (result.total_count !== result.workflow_runs.length) return null;
  const runs = result.workflow_runs.filter(
    (run) =>
      run.event === 'pull_request' &&
      run.head_repository?.full_name === sourceRepo &&
      run.head_sha === pr.head.sha &&
      run.head_branch === pr.head.ref &&
      run.created_at >= pr.created_at,
  );
  if (runs.some((run) => run.status !== 'completed')) return null;
  const ci = runs.filter((run) => run.path === '.github/workflows/ci.yml');
  const feedback = runs.filter((run) => run.path === '.github/workflows/submissions.yml');
  const passed = ci.filter((run) => run.conclusion === 'success');
  if (!feedback.length || passed.length !== 1) return null;
  const [run] = passed;
  const other = runs.filter((item) => item.conclusion !== 'success');
  if (!other.length) return { run, reopened: false };
  const [previous] = other;
  if (other.length !== 1 || !ci.includes(previous) || previous.conclusion !== 'cancelled') return null;
  if (!(await confirmedReopen(pr, previous, run, feedback, api))) return null;
  return { run, reopened: true };
}

// The two macOS status jobs report a shared runner's results. Require the real
// suite steps and archive test there as well before reusing a full CI run.
function testedOnMac(job, revision) {
  const names = [
    'Node 22 suite at ' + revision,
    'Node 24 suite at ' + revision,
    'Exercise installed CLI with isolated client homes',
  ];
  return names.every((name) => {
    const matches = job.steps?.filter((step) => step.name === name);
    return matches?.length === 1 && matches[0].conclusion === 'success';
  });
}

// "Re-run failed jobs" copies passing jobs into the new attempt without their steps.
// Read each copied job from the earlier attempt of the same run and commit where it ran.
async function restoreSteps(run, jobs, api) {
  const copied = (job) => job.conclusion === 'success' && !job.steps?.length;
  const missing = new Set([...jobs.values()].filter(copied).map((job) => job.name));
  for (let attempt = run.run_attempt - 1; missing.size && attempt >= 1; attempt--) {
    const result = await api('actions/runs/' + run.id + '/attempts/' + attempt + '/jobs?per_page=100');
    if (result.total_count !== result.jobs.length) return false;
    for (const job of result.jobs) {
      if (
        missing.has(job.name) &&
        job.run_id === run.id &&
        job.head_sha === run.head_sha &&
        job.conclusion === 'success' &&
        job.steps?.length
      ) {
        jobs.set(job.name, { ...jobs.get(job.name), steps: job.steps });
        missing.delete(job.name);
      }
    }
  }
  return true;
}

function passedStep(job, name) {
  const steps = job?.steps?.filter((step) => step.name === name);
  return job?.conclusion === 'success' && steps?.length === 1 && steps[0].conclusion === 'success';
}

function archiveEvidence(jobs) {
  return (
    passedStep(jobs.get('distribution / pack'), 'Build the allowlisted archive') &&
    lifecycle.every((name) => passedStep(jobs.get(name), 'Exercise installed CLI with isolated client homes'))
  );
}

// Only the six platform suites can be inherited by a metadata PR. The
// protected verifier, repository quality and fresh archive checks must run.
function metadataEvidence(jobs, label) {
  return (
    passedStep(jobs.get('sync'), label.replace(/^Reuse /, 'Verify release metadata ')) &&
    jobs.get('quality / quality')?.conclusion === 'success' &&
    archiveEvidence(jobs)
  );
}

// GitHub reports the source SHA on PR runs and can drop the PR link after merge.
// Each successful check records the actual refs/pull/N/merge checkout instead.
export async function testedMerge(pr, api, sourceRepo = REPO) {
  if (!Number.isSafeInteger(pr.number)) return null;
  const selected = await passedRuns(pr, api, sourceRepo);
  if (!selected || !Number.isSafeInteger(selected.run.id)) return null;
  const { run, reopened } = selected;
  const result = await api('actions/runs/' + run.id + '/jobs?per_page=100');
  const jobs = new Map(result.jobs.map((job) => [job.name, job]));
  if (result.total_count !== jobs.size || jobs.size !== result.jobs.length) return null;
  if (Number.isSafeInteger(run.run_attempt) && run.run_attempt > 1 && !(await restoreSteps(run, jobs, api)))
    return null;
  const evidence = classifyMerge(pr, jobs);
  // Only a complete replacement can supersede a cancellation. Never inherit
  // platform results or archive evidence from the cancelled run.
  if (reopened && !(evidence?.full && evidence.archive)) return null;
  return evidence;
}

function classifyMerge(pr, jobs) {
  if (![...tests, ...lifecycle].every((name) => jobs.get(name)?.conclusion === 'success')) return null;
  const steps = tests.map(
    (name) =>
      jobs
        .get(name)
        .steps?.filter((step) => step.conclusion === 'success' && /^(Test|Reuse) refs\/pull\//.test(step.name)) ??
      [],
  );
  const label = steps[0][0]?.name;
  if (!label || steps.some((list) => list.length !== 1 || list[0].name !== label)) return null;
  const match = /^(Test|Reuse) refs\/pull\/(\d+)\/merge at ([0-9a-f]{40})$/.exec(label);
  if (!match || match[2] !== String(pr.number)) return null;
  const full = match[1] === 'Test';
  if (!full && pr.head.ref === 'automation/ecu-release' && pr.base.ref === 'dev') {
    return metadataEvidence(jobs, label) ? { sha: match[3], full: false, metadata: true } : null;
  }
  if (full && !testedOnMac(jobs.get('distribution / lifecycle (macos-latest)'), match[3])) return null;
  const expected = full ? 'success' : 'skipped';
  if (['quality / quality', 'distribution / pack'].some((name) => jobs.get(name)?.conclusion !== expected))
    return null;
  return { sha: match[3], full, archive: full && archiveEvidence(jobs) };
}
