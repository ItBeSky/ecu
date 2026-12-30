import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { REPO } from '../cli/version.mjs';
import { github, mergedPull, requireCI } from '../release/gates.mjs';
import { ensureCurrent, verifyMetadata } from '../release/promotion.mjs';
import { testedMerge } from './evidence.mjs';

const sha = /^[0-9a-f]{40}$/;

function matchesBranch(branch, ref = branch.ref) {
  return branch?.repo?.full_name === REPO && branch.ref === ref && sha.test(branch.sha);
}

function matchesTree(commit, revision, tree) {
  return commit?.sha === revision && sha.test(tree) && commit.tree?.sha === tree;
}

function matchesMerge(commit, revision, pr, tree) {
  return (
    matchesTree(commit, revision, tree) &&
    commit.parents?.length === 2 &&
    commit.parents[0].sha === pr.base.sha &&
    commit.parents[1].sha === pr.head.sha
  );
}

// A history-only repair can preserve a newer, fully tested dev tree.
// Automatic review still requires all three trees to match tested main.
export async function reuseMain(pr, merge, api = github, { identicalBranches = false } = {}) {
  const { base, head } = pr;
  if (!matchesBranch(base, 'dev') || !matchesBranch(head, 'main') || !sha.test(merge)) return false;

  const [candidate, tested] = await Promise.all([api('git/commits/' + merge), api('git/commits/' + head.sha)]);
  const tree = candidate.tree?.sha;
  if (tested.sha !== head.sha || !sha.test(tested.tree?.sha) || !matchesMerge(candidate, merge, pr, tree))
    return false;
  if (tree !== tested.tree.sha) {
    if (identicalBranches || (await devEvidence(base.sha, tree, api))?.run.full !== true) return false;
  } else if (identicalBranches) {
    const dev = await api('git/commits/' + base.sha);
    if (!matchesTree(dev, base.sha, tested.tree.sha)) return false;
  }
  await requireCI(head.sha, api);
  await ensureCurrent(api, base.sha, head.sha);
  return true;
}

// Compare both the final merge and the temporary merge tested by Actions.
async function priorChecks(commit, pr, api) {
  const tree = commit.tree?.sha;
  if (!matchesBranch(pr.head) || !matchesMerge(commit, pr.merge_commit_sha, pr, tree)) return null;
  const run = await testedMerge(pr, api);
  if (!run || !matchesMerge(await api('git/commits/' + run.sha), run.sha, pr, tree)) return null;
  return run;
}

async function devEvidence(dev, tree, api, knownCommit) {
  const commit = knownCommit ?? (await api('git/commits/' + dev));
  if (!matchesTree(commit, dev, tree)) return null;
  const source = await mergedPull(dev, 'dev', api);
  if (source.head.ref === 'main') return null;
  const run = await priorChecks(commit, source, api);
  return run && { source, run };
}

export async function fullSourceChecks(dev, api, expectedTree) {
  const commit = await api('git/commits/' + dev);
  const evidence = await devEvidence(dev, expectedTree ?? commit.tree?.sha, api, commit);
  return evidence?.run.full === true && evidence.run.archive === true;
}

// A targeted run is never full evidence for another metadata PR or a return
// sync. Revalidate its signature and its original, fully tested parent.
async function verifiedSource(pr, main, tree, api) {
  try {
    const signed = await verifyMetadata(pr, main, api);
    if (signed.tree !== tree) return false;
    return await fullSourceChecks(signed.source, api);
  } catch {
    return false;
  }
}

async function testedDev(dev, main, tree, api) {
  const evidence = await devEvidence(dev, tree, api);
  if (!evidence) return false;
  const { source, run } = evidence;
  if (!run.full && !(run.metadata && (await verifiedSource(source, main, tree, api)))) return false;
  const comparison = await api('compare/' + main + '...' + dev);
  return comparison.status === 'ahead' && comparison.merge_base_commit?.sha === main;
}

async function reusePromotion(pr, revision, api) {
  if (!matchesBranch(pr.base, 'main') || !matchesBranch(pr.head, 'dev')) return false;
  const merge = await api('git/commits/' + revision);
  const tree = merge.tree?.sha;
  if (!matchesMerge(merge, revision, pr, tree)) return false;
  if (!(await testedDev(pr.head.sha, pr.base.sha, tree, api))) return false;
  await ensureCurrent(api, pr.head.sha, pr.base.sha);
  return true;
}

async function reusePush(event, revision, api) {
  if (event.ref !== 'refs/heads/main' || event.after !== revision || event.forced !== false) return false;
  const pr = await mergedPull(revision, 'main', api);
  if (pr.base.sha !== event.before || !matchesBranch(pr.head, 'dev')) return false;
  const commit = await api('git/commits/' + revision);
  const prior = await priorChecks(commit, pr, api);
  if (!prior) return false;
  // A lightweight promotion is never evidence by itself. Recheck the original full run.
  if (!prior.full && !(await testedDev(pr.head.sha, event.before, commit.tree.sha, api))) return false;
  await ensureCurrent(api, pr.head.sha, revision);
  return true;
}

export async function reuseChecks(event, revision, api = github) {
  if (!sha.test(revision) || event.repository?.full_name !== REPO) return false;
  const pr = event.pull_request;
  if (!pr) return reusePush(event, revision, api);
  return pr.base.ref === 'dev' ? reuseMain(pr, revision, api) : reusePromotion(pr, revision, api);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { GITHUB_EVENT_PATH, GITHUB_SHA, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env;
  let reuse = false;
  try {
    reuse = await reuseChecks(JSON.parse(readFileSync(GITHUB_EVENT_PATH, 'utf8')), GITHUB_SHA);
  } catch (error) {
    console.warn('Cannot verify prior CI. Running full CI.', error.message);
  }
  const message = reuse
    ? 'Verified the tested tree for ' + GITHUB_SHA + '. Reusing prior checks.'
    : 'No verified tree match. Running full CI.';
  appendFileSync(GITHUB_STEP_SUMMARY, message + '\n');
  appendFileSync(GITHUB_OUTPUT, 'reuse=' + reuse + '\n');
}
