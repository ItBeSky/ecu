import { appendFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO } from '../cli/version.mjs';
import { matchesReleaseEdits } from '../release/automatic.mjs';
import { recommend } from '../release/bump.mjs';
import { github, reviewNotes } from '../release/gates.mjs';
import { history, reader } from '../release/history.mjs';
import { check } from '../release/metadata.mjs';
import { ensureCurrent, verifyMetadata } from '../release/promotion.mjs';
import { fullSourceChecks } from './sync.mjs';

const sha = /^[0-9a-f]{40}$/;

// Run main's trusted renderer against the separate PR checkout as data only.
function reproducible({ root, git, main }, { source, metadata, next }) {
  const current = JSON.parse(git('show', main + ':package.json')).version;
  const { commits, source: baseline, base } = history(current, git, undefined, source);
  if (baseline !== 'tag' || git('merge-base', base, main).trim() !== base) return false;
  const plan = recommend(current, commits);
  if (!plan.ready || plan.next !== next || check(root) !== next) return false;
  reviewNotes(root, next);
  return matchesReleaseEdits({ root, git, v: next }, { dev: source, metadata, plan });
}

async function eligible(input) {
  const { event, revision, git, main, api } = input;
  const pr = event.pull_request;
  if (
    event.repository?.full_name !== REPO ||
    pr?.state !== 'open' ||
    pr.draft !== false ||
    !Number.isSafeInteger(pr.number) ||
    !sha.test(main) ||
    !sha.test(revision) ||
    git('rev-parse', '--verify', 'HEAD').trim() !== revision
  )
    return false;

  const signed = await verifyMetadata(pr, main, api);
  const { source, metadata, tree } = signed;
  const merge = await api('git/commits/' + revision);
  if (
    merge.sha !== revision ||
    merge.parents?.length !== 2 ||
    merge.parents[0].sha !== source ||
    merge.parents[1].sha !== metadata ||
    merge.tree?.sha !== tree ||
    git('merge-base', main, source).trim() !== main
  )
    return false;
  if (!reproducible(input, signed)) return false;
  const original = git('rev-parse', source + '^{tree}').trim();
  if (!(await fullSourceChecks(source, api, original))) return false;
  await ensureCurrent(api, source, main);
  return true;
}

export async function verifyReleaseMetadata(input) {
  try {
    return await eligible(input);
  } catch {
    // Absent evidence, stale branches or an unreadable candidate select full CI.
    return false;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { GITHUB_EVENT_PATH, GITHUB_SHA, GITHUB_OUTPUT, GITHUB_REF, GITHUB_EVENT_NAME } = process.env;
  const event = JSON.parse(readFileSync(GITHUB_EVENT_PATH, 'utf8'));
  const root = resolve('release-candidate');
  const main = reader(process.cwd())('rev-parse', '--verify', 'HEAD').trim();
  if (
    GITHUB_EVENT_NAME === 'pull_request' &&
    GITHUB_REF === 'refs/pull/' + event.pull_request.number + '/merge' &&
    (await verifyReleaseMetadata({ event, revision: GITHUB_SHA, root, git: reader(root), main, api: github }))
  ) {
    appendFileSync(GITHUB_OUTPUT, 'metadata=true\n');
  } else {
    console.warn('Cannot verify the signed release and full source CI. Running full CI.');
    process.exitCode = 1;
  }
}
