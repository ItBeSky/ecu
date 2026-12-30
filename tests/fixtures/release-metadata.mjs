import { cpSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeTempDir, removeDir } from '../helpers.mjs';
import { prepare, releasePaths } from '../../release/metadata.mjs';
import { recommend } from '../../release/bump.mjs';
import { draftNotes } from '../../release/plan.mjs';
import { promotionDetails } from '../../release/promotion.mjs';

// Add a signed metadata PR between a fully tested feature merge and promotion.
export function metadataFixture(t, fixture) {
  const { prior, promotion, routes, merged, api } = fixture;
  const { pr, tested, runs, jobs } = prior;
  const main = promotion.pr.base.sha;
  const source = pr.base.sha;
  const revision = tested.sha;
  const feature = merged(
    63,
    { ...pr.base, sha: main },
    { ...pr.head, sha: '5'.repeat(40) },
    source,
    '6'.repeat(40),
    'Test',
  );
  feature.actual.tree = feature.tested.tree = { sha: 'e'.repeat(40) };
  const root = makeTempDir('ecu-metadata-');
  t.after(() => removeDir(root));
  const repo = fileURLToPath(new URL('../../', import.meta.url));
  for (const name of [
    '.claude-plugin',
    '.codex-plugin/plugin.json',
    '.agents/plugins/marketplace.json',
    '.antigravity-plugin',
    'hooks/codex-hooks.json',
    'hooks.json',
    'assets/icon.png',
    'README.md',
    'package.json',
    'pnpm-lock.yaml',
    'CHANGELOG.md',
  ])
    cpSync(join(repo, name), join(root, name), { recursive: true });
  const read = (name) => readFileSync(join(repo, name), 'utf8');
  const current = JSON.parse(read('package.json')).version;
  const message = 'fix: correct a release fixture';
  const plan = recommend(current, [{ sha: source, message }]);
  const next = plan.next;
  prepare(root, next, false, draftNotes(plan));
  const date = readFileSync(join(root, 'CHANGELOG.md'), 'utf8').match(/^## \[[^\]]+\] - (\d{4}-\d{2}-\d{2})/m)[1];
  const files = [...releasePaths(next)].map((filename) => ({
    filename,
    status: filename.startsWith('docs/releases/') ? 'added' : 'modified',
  }));
  const delta = files.map(
    ({ filename, status }) =>
      (status === 'added' ? ':000000 100644 0000000 1234567 A' : ':100644 100644 7654321 1234567 M') +
      '\t' +
      filename,
  );
  const { title, body } = promotionDetails(next, source, main);
  const user = { login: 'github-actions[bot]', type: 'Bot' };
  Object.assign(pr, { title, body, user });
  pr.head.ref = 'automation/ecu-release';
  for (const run of runs) run.head_branch = pr.head.ref;
  const signed = {
    sha: pr.head.sha,
    parents: [{ sha: source }],
    author: user,
    files,
    commit: { tree: tested.tree, verification: { verified: true }, message: title },
  };
  routes.set('commits/' + signed.sha, signed);
  const event = {
    repository: pr.head.repo,
    pull_request: { ...pr, state: 'open', draft: false, merged_at: null, merge_commit_sha: revision },
  };
  const candidateApi = async (route) =>
    route === 'branches/dev'
      ? { commit: { sha: source } }
      : route === 'branches/main'
        ? { commit: { sha: main } }
        : api(route);
  const git = (...args) => {
    const command = args.join(' ');
    if (command === 'rev-parse --verify HEAD') return revision;
    if (command === 'rev-parse --is-shallow-repository') return 'false';
    if (command === 'rev-parse ' + source + '^{tree}') return feature.actual.tree.sha;
    if (command === 'tag --list v' + current) return 'v' + current;
    if (command === 'rev-parse --verify refs/tags/v' + current + '^{commit}') return main;
    if (command === 'merge-base ' + main + ' ' + source) return main;
    if (command === 'merge-base ' + main + ' ' + main) return main;
    if (command === 'show ' + main + ':package.json') return read('package.json');
    if (command.startsWith('show ' + source + ':')) return read(args[1].split(':')[1]);
    if (command === 'show -s --format=%ct ' + signed.sha) return String(Date.parse(date) / 1000);
    if (args[0] === 'log' && args.at(-1) === main + '..' + source) return [source, main, message, ''].join('\0');
    if (command === 'diff --raw --no-renames ' + source + ' HEAD --') return delta.join('\n');
    throw new Error('Unexpected release history request ' + command);
  };
  const success = (name) => ({ name, conclusion: 'success' });
  for (const job of feature.jobs) {
    if (job.name === 'distribution / pack') job.steps = [success('Build the allowlisted archive')];
    if (job.name.startsWith('distribution / lifecycle') && !job.steps.length)
      job.steps = [success('Exercise installed CLI with isolated client homes')];
  }
  for (const job of jobs) {
    if (job.name.startsWith('Tests (')) job.steps[0].name = job.steps[0].name.replace(/^Test /, 'Reuse ');
    if (job.name.startsWith('distribution / lifecycle'))
      job.steps = [success('Exercise installed CLI with isolated client homes')];
    if (job.name === 'distribution / pack') job.steps = [success('Build the allowlisted archive')];
  }
  jobs.push({
    ...success('sync'),
    steps: [success('Verify release metadata refs/pull/' + pr.number + '/merge at ' + revision)],
  });
  routes.get('actions/runs/' + runs[0].id + '/jobs?per_page=100').total_count = jobs.length;
  return {
    ...fixture,
    feature,
    signed,
    delta,
    next,
    input: { root, git, api: candidateApi, main, event, revision },
  };
}
