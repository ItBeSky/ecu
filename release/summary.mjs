import { appendFileSync } from 'node:fs';
import { REPO } from '../cli/version.mjs';
import { testedMerge } from '../quality/evidence.mjs';

const url = 'https://github.com/' + REPO;
const release = '[ECU release](' + url + '/actions/workflows/release.yml?query=branch%3Amain)';
const commit = (sha) => '[`' + sha.slice(0, 8) + '`](' + url + '/commit/' + sha + ')';

// Read job records only after the driver finishes. Never infer reuse from a
// branch name, or allow an unavailable summary detail to affect a merge.
async function checks(pr, api) {
  const unknown = 'Passed · execution details unavailable';
  try {
    const evidence = await testedMerge(pr, api);
    if (!evidence || (pr.merge_commit_sha && evidence.sha !== pr.merge_commit_sha)) return unknown;
    if (evidence.full) return 'Executed full CI';
    if (evidence.metadata) return 'Reused platform suites · executed quality and archive checks';
    return 'Reused verified checks';
  } catch {
    return unknown;
  }
}

// Phase 1 diagnostics put recovery guidance in a separate final paragraph.
// Preserve the original job names and links without repeating the instructions.
function interruption(message) {
  const pending = message.startsWith('Checks did not finish in time on PR #');
  const failed = message.startsWith('Unsuccessful PR checks on PR #');
  const paragraphs = message.split('\n\n');
  const action = (pending || failed) && paragraphs.length > 1 ? paragraphs.pop() : null;
  return {
    result: pending ? 'Pending' : failed ? 'Failed' : 'Stopped',
    details: paragraphs.join('\n\n'),
    action: action ?? 'Resolve the stop above before starting a new Prepare ECU release run on main.',
  };
}

function nextStep(state, stop, env) {
  if (stop) return stop.action;
  if (state.promoted) {
    const npm = env.ECU_PUBLISH_ENABLED === 'true' ? ' Review npm publication if approval is requested.' : '';
    return 'Follow main CI and ' + release + ' for this commit.' + npm;
  }
  if (state.alreadyCurrent) return 'Check the existing ' + release + ' run for publication status.';
  if (state.metadata) return 'Review the release PR and wait for its required checks and approval.';
  return 'No version change. No proposal created.';
}

async function pullRow(stage, pr, merged, target, stop, api) {
  const link = url + '/pull/' + pr.number;
  if (!merged) {
    const result = stop?.result ?? 'Pending';
    return '| ' + stage + ' [PR #' + pr.number + '](' + link + ') | ' + result + ' | See the PR |';
  }
  const label = '[Merged PR #' + pr.number + ' into ' + target + '](' + link + ')';
  return '| ' + stage + ' | ' + label + ' · ' + commit(merged) + ' | ' + (await checks(pr, api)) + ' |';
}

async function stages(state, stop, api) {
  const rows = [];
  if (state.resumed) {
    rows.push(
      '| Release metadata | Already merged into dev at ' +
        commit(state.resumed) +
        ' before resuming | Prior request |',
    );
  } else if (state.metadata) {
    rows.push(pullRow('Release metadata', state.metadata, state.prepared, 'dev', stop, api));
  }
  if (state.promotion) {
    rows.push(pullRow('Promotion', state.promotion, state.promoted, 'main', stop, api));
  } else if (state.alreadyCurrent) {
    rows.push('| Promotion | Main already contains dev | No merge needed |');
  } else if (stop && (state.resumed || state.prepared)) {
    rows.push('| Promotion | Stopped | See details below |');
  }
  if (state.promoted) {
    rows.push('| Main CI | Pending at handoff | Follow ' + commit(state.promoted) + ' |');
    rows.push('| Publication | Unconfirmed | Separate GitHub and npm results |');
  }
  if (!rows.length) return [];
  return ['| Stage | Result | Checks |', '| --- | --- | --- |', ...(await Promise.all(rows)), ''];
}

export async function writeReleaseSummary(env, main, state, api) {
  if (!env.GITHUB_STEP_SUMMARY) return;
  const stop = state.stopped ? interruption(state.stopped) : null;
  const title = state.promotion?.title ?? state.metadata?.title ?? '';
  const version = state.version ?? /^chore: release ECU ([0-9][a-z0-9.-]*)$/.exec(title)?.[1];
  const lines = [
    '### ECU release request by ' +
      env.GITHUB_ACTOR +
      ' · [Run](' +
      url +
      '/actions/runs/' +
      env.GITHUB_RUN_ID +
      ')',
    '',
  ];
  if (version) lines.push('Proposed version `' + version + '`', '');
  if (/^[a-f0-9]{40}$/.test(env.EXPECTED_DEV) && /^[a-f0-9]{40}$/.test(main))
    lines.push('Starting commits · dev ' + commit(env.EXPECTED_DEV) + ' · main ' + commit(main), '');
  lines.push(...(await stages(state, stop, api)));
  if (stop) lines.push('**Stopped:** ' + stop.details, '');
  lines.push('**Next step** — ' + nextStep(state, stop, env), '');
  appendFileSync(env.GITHUB_STEP_SUMMARY, lines.join('\n'));
}
