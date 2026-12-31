import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO } from '../cli/version.mjs';
import { drivePromotion, drivePull } from '../release/drive.mjs';
import { releasePaths } from '../release/metadata.mjs';
import { promotionDetails } from '../release/promotion.mjs';
import { runRequest } from '../release/replan.mjs';
import { makeTempDir, removeDir } from './helpers.mjs';

const repo = { full_name: REPO };
const main = '1'.repeat(40);
const source = '2'.repeat(40);
const signed = '3'.repeat(40);
const dev = '4'.repeat(40);
const merged = '5'.repeat(40);
const version = '0.11.0';
const created = '2026-12-30T00:00:00Z';
const branch = (ref, sha) => ({ repo, ref, sha });

function fixture() {
  const metadata = {
    number: 229,
    state: 'open',
    draft: false,
    created_at: created,
    mergeable_state: 'clean',
    user: { login: 'mrbusysky-ecu-sync[bot]' },
    head: branch('automation/ecu-release', signed),
    base: branch('dev', source),
    ...promotionDetails(version, source, main),
  };
  const promotion = {
    ...metadata,
    number: 230,
    head: branch('dev', dev),
    base: branch('main', main),
    ...promotionDetails(version, dev, main, 'main'),
  };
  const prepared = { ...metadata, state: 'closed', merged_at: created, merge_commit_sha: dev };
  const tree = { sha: '6'.repeat(40) };
  const commit = {
    sha: signed,
    author: { login: 'github-actions[bot]' },
    parents: [{ sha: source }],
    commit: { verification: { verified: true }, tree, message: metadata.title },
    files: [...releasePaths(version)].map((filename) => ({ filename, status: 'modified' })),
  };
  const data = {
    'branches/main': { commit: { sha: main } },
    'branches/dev': { commit: { sha: dev } },
    ['commits/' + dev + '/pulls?per_page=100']: [prepared],
    ['compare/' + main + '...' + dev]: { status: 'ahead' },
    ['commits/' + signed]: commit,
    ['git/commits/' + dev]: { sha: dev, tree, parents: [{ sha: source }, { sha: signed }] },
    'pulls?state=closed&base=dev&head=ItBeSky:automation/ecu-release&per_page=100': [prepared],
    'pulls?state=open&base=main&head=ItBeSky:dev': [promotion],
    'pulls/229': metadata,
    'pulls/230': promotion,
  };
  const writes = [];
  const io = {
    api: async (route) => {
      assert.ok(Object.hasOwn(data, route), 'Unexpected read ' + route);
      return structuredClone(data[route]);
    },
    wait: async () => {},
    review: async (route, input) => {
      writes.push([route, input.commit_id]);
      return { state: 'APPROVED', commit_id: input.commit_id };
    },
    app: async (route, input) => {
      writes.push([route, input.sha]);
      return { merged: true, sha: merged };
    },
  };
  return { data, metadata, promotion, commit, io, writes };
}

function checks(data, pr, status = 'success') {
  const runs = ['ci', 'submissions'].map((key, i) => ({
    id: 70 + i,
    run_attempt: 2,
    path: '.github/workflows/' + key + '.yml',
    created_at: created,
    event: 'pull_request',
    head_sha: pr.head.sha,
    head_repository: repo,
    head_branch: pr.head.ref,
    pull_requests: [structuredClone(pr)],
    status: 'completed',
    conclusion: 'success',
  }));
  const waiting = ['queued', 'in_progress'].includes(status);
  Object.assign(runs[0], { status: waiting ? status : 'completed', conclusion: waiting ? null : status });
  data['actions/runs?event=pull_request&head_sha=' + pr.head.sha + '&per_page=100'] = {
    total_count: runs.length,
    workflow_runs: runs,
  };
  data['actions/runs/70/attempts/2/jobs?per_page=100'] = {
    total_count: 2,
    jobs: [
      { name: 'quality', status: 'completed', conclusion: 'success' },
      { name: 'distribution / lifecycle (macos-latest)', status: runs[0].status, conclusion: runs[0].conclusion },
    ],
  };
}

function resume(t, io) {
  const folder = makeTempDir('ecu-release-recovery-');
  t.after(() => removeDir(folder));
  const summary = join(folder, 'summary.md');
  const env = {
    GITHUB_ACTIONS: 'true',
    GITHUB_REPOSITORY: REPO,
    GITHUB_EVENT_NAME: 'workflow_dispatch',
    GITHUB_WORKFLOW_REF: REPO + '/.github/workflows/replan.yml@refs/heads/main',
    GITHUB_REF: 'refs/heads/main',
    GITHUB_REF_PROTECTED: 'true',
    GITHUB_RUN_ATTEMPT: '1',
    GITHUB_RUN_ID: '11',
    GITHUB_ACTOR_ID: '123',
    GITHUB_REPOSITORY_OWNER_ID: '123',
    GITHUB_ACTOR: 'owner',
    GITHUB_TRIGGERING_ACTOR: 'owner',
    GITHUB_SHA: main,
    EXPECTED_DEV: dev,
    ECU_MANUAL_RELEASE_PR_ENABLED: 'true',
    GITHUB_STEP_SUMMARY: summary,
    ECU_APP_SLUG: 'mrbusysky-ecu-sync',
    ECU_APP_TOKEN: 'fixture',
  };
  const run = (overrides = {}) =>
    runRequest({
      main,
      env,
      git: (cmd) => (cmd === 'rev-parse' ? dev : assert.fail(cmd)),
      api: io.api,
      prepare: () => assert.fail('Duplicated preparation'),
      pull: () => assert.fail('Repeated the metadata merge'),
      promote: (sha, deps) => drivePromotion(sha, { ...deps, ...io }),
      ...overrides,
    });
  return { run, env, summary: () => readFileSync(summary, 'utf8') };
}

test('1. Cancelled checks identify the exact job and recovery action, distinct from a runner delay', async (t) => {
  const f = fixture();
  checks(f.data, f.promotion, 'cancelled');
  const request = resume(t, f.io);
  await assert.rejects(request.run(), /cancelled/i);
  const log = request.summary();
  assert.match(log, /PR #230/);
  assert.match(log, /CI.*cancelled/i);
  assert.match(log, /distribution \/ lifecycle \(macos-latest\)/);
  assert.match(log, /actions\/runs\/70\/attempts\/2/);
  assert.match(log, /new .*Prepare ECU release.*main/i);
  assert.doesNotMatch(log, /quality|approve manually|merge manually/i);
  for (const status of ['queued', 'in_progress']) {
    checks(f.data, f.promotion, status);
    await assert.rejects(drivePull(230, { ...f.io, polls: 0 }), (error) => {
      assert.match(error.message, /in time/);
      assert.match(error.message, status === 'queued' ? /queued/i : /in progress/i);
      assert.doesNotMatch(error.message, /cancelled|failed tests/i);
      return true;
    });
  }
  assert.deepEqual(f.writes, []);
});

test('2. A fresh owner request resumes the signed dev merge using the existing promotion PR exactly once', async (t) => {
  const f = fixture();
  checks(f.data, f.promotion);
  const request = resume(t, f.io);
  assert.deepEqual(await request.run(), { number: 230, merged });
  assert.deepEqual(f.writes, [
    ['pulls/230/reviews', dev],
    ['pulls/230/merge', dev],
  ]);
  assert.equal(f.promotion.title, 'chore: release ECU 0.11.0');
  assert.match(request.summary(), /already merged into dev.*resuming/i);
  assert.match(request.summary(), /Merged PR #230 into main/);
});

test('3. Moved commits, invalid signatures and unsuccessful checks block approval and merge', async () => {
  for (const issue of ['moved head', 'moved base', 'signature', 'failure', 'missing details']) {
    const f = fixture();
    f.data['branches/dev'].commit.sha = source;
    const failed = issue === 'failure' || issue === 'missing details';
    checks(f.data, f.metadata, failed ? 'failure' : issue.startsWith('moved') ? 'queued' : 'success');
    if (issue === 'signature') f.commit.commit.verification.verified = false;
    if (issue === 'missing details') delete f.data['actions/runs/70/attempts/2/jobs?per_page=100'];
    f.io.wait = async () => {
      if (issue === 'moved head') f.metadata.head = branch('automation/ecu-release', merged);
      if (issue === 'moved base') f.metadata.base = branch('dev', merged);
    };
    const expected = {
      'moved head': /changed/,
      'moved base': /changed/,
      signature: /verified release/,
      failure: /failure.*macos-latest/i,
      'missing details': /failure.*unavailable/i,
    };
    await assert.rejects(drivePull(229, { ...f.io, polls: 1 }), expected[issue], issue);
    assert.deepEqual(f.writes, [], issue);
  }
});

// Match the job names recorded by the CI evidence reader, including the
// distinct metadata-only mode. These results are for reporting after merge.
function summaryJobs(f, pr, mode) {
  checks(f.data, pr);
  const run = f.data['actions/runs?event=pull_request&head_sha=' + pr.head.sha + '&per_page=100'].workflow_runs[0];
  const id = pr.number * 10;
  run.id = id;
  run.run_attempt = 1;
  const revision = (pr === f.metadata ? '7' : '8').repeat(40);
  pr.merge_commit_sha = revision;
  const label = 'refs/pull/' + pr.number + '/merge at ' + revision;
  const success = (name) => ({ name, conclusion: 'success' });
  const jobs = [];
  for (const os of ['ubuntu-latest', 'windows-latest', 'macos-latest']) {
    const steps = mode === 'reuse' ? [] : [success('Exercise installed CLI with isolated client homes')];
    for (const node of [22, 24]) {
      if (os === 'macos-latest' && mode === 'full') steps.push(success('Node ' + node + ' suite at ' + revision));
      jobs.push({
        ...success('Tests (' + os + ', Node ' + node + ')'),
        steps: [success((mode === 'full' ? 'Test ' : 'Reuse ') + label)],
      });
    }
    jobs.push({ ...success('distribution / lifecycle (' + os + ')'), steps });
  }
  const conclusion = mode === 'reuse' ? 'skipped' : 'success';
  jobs.push({ name: 'quality / quality', conclusion, steps: [success('quality')] });
  jobs.push({ name: 'distribution / pack', conclusion, steps: [success('Build the allowlisted archive')] });
  if (mode === 'metadata') jobs.push({ ...success('sync'), steps: [success('Verify release metadata ' + label)] });
  f.data['actions/runs/' + id + '/jobs?per_page=100'] = { total_count: jobs.length, jobs };
}

test('Actions summary shows executed and reused checks, both merges and the pending publication handoff once', async (t) => {
  for (const mode of ['metadata', 'full']) {
    const f = fixture();
    summaryJobs(f, f.metadata, mode);
    summaryJobs(f, f.promotion, 'reuse');
    f.data['commits/' + source + '/pulls?per_page=100'] = [
      {
        ...f.metadata,
        merged_at: created,
        merge_commit_sha: source,
        head: branch('feature/example', signed),
      },
    ];
    const request = resume(t, f.io);
    request.env.EXPECTED_DEV = source;
    request.env.ECU_PUBLISH_ENABLED = 'true';
    const result = await request.run({
      git: () => source,
      prepare: async () => f.metadata,
      pull: async (number) => {
        assert.equal(number, 229);
        return dev;
      },
    });
    assert.deepEqual(result, { number: 230, merged });
    const text = request.summary();
    assert.equal(text.match(/### ECU release request/g)?.length, 1);
    assert.match(text, /\| Stage \| Result \| Checks \|/);
    assert.match(text, /pull\/229/);
    assert.match(text, /pull\/230/);
    assert.match(text, mode === 'metadata' ? /Reused.*platform.*[Ee]xecuted.*archive/i : /Executed full CI/);
    assert.match(text, /Reused.*verified.*checks/i);
    assert.match(text, /Merged PR #230 into main/);
    assert.match(text, /Main CI.*Pending/);
    assert.ok(text.includes('/commit/' + merged));
    assert.match(text, /Next step.*ECU release.*npm.*approval/i);
    assert.doesNotMatch(text, /Waiting for checks|published successfully|npm published|fixture/);
  }
});

test('Actions summary preserves the interrupted stage and gives one recovery action', async (t) => {
  for (const status of ['cancelled', 'failure', 'queued']) {
    const f = fixture();
    checks(f.data, f.promotion, status);
    const request = resume(t, f.io);
    await assert.rejects(
      request.run({
        promote: (sha, deps) =>
          drivePromotion(sha, {
            ...deps,
            ...f.io,
            drive: (number, input) => drivePull(number, { ...input, polls: 0 }),
          }),
      }),
      /Unsuccessful|in time/,
    );
    const text = request.summary();
    assert.match(text, /already merged into dev.*resuming/i);
    assert.match(text, status === 'queued' ? /pull\/230.*Pending/ : /pull\/230.*Failed/);
    assert.match(text, /distribution \/ lifecycle \(macos-latest\)/);
    assert.match(text, /actions\/runs\/70\/attempts\/2/);
    assert.equal(text.match(/Next step/g)?.length, 1);
    assert.match(text, status === 'queued' ? /Wait for the missing or pending/ : /Review the affected checks/);
    assert.match(text, /new Prepare ECU release run on main/);
    assert.doesNotMatch(text, /Merged PR #230|approve npm|published successfully/i);
    assert.deepEqual(f.writes, []);
  }
});

test('Actions summary leaves required checks, protected branches and release approvals intact', async (t) => {
  const workflow = (name) =>
    readFileSync(new URL('../.github/workflows/' + name + '.yml', import.meta.url), 'utf8');
  const prepare = workflow('replan');
  const ci = workflow('ci');
  const release = workflow('release');
  for (const source of [ci, prepare, release]) assert.ok(source.includes(`github.repository == '${REPO}'`));
  assert.ok(ci.includes(`github.repository != '${REPO}'`));
  assert.ok(prepare.includes(`github.workflow_ref == '${REPO}/.github/workflows/replan.yml@refs/heads/main'`));
  assert.match(prepare, /^name: Prepare ECU release\s+run-name: Prepare ECU release/);
  assert.match(prepare, /github.ref_protected/);
  assert.match(prepare, /github.actor_id == github.repository_owner_id/);
  assert.match(prepare, /github.run_attempt == '1'/);
  assert.match(ci, /name: Tests \(\$\{\{ matrix.os \}\}, Node/);
  assert.match(ci, /name: Tests \(macos-latest, Node/);
  assert.match(ci, /os: \[ubuntu-latest, windows-latest\]/);
  assert.match(ci, /node: \[22, 24\]/);
  assert.match(workflow('submissions'), /run: node release\/branches.mjs verify/);
  assert.match(
    release,
    /github.event.workflow_run.conclusion == 'success' && github.event.workflow_run.head_sha == github.sha/,
  );
  assert.match(release, /environment: release\s+permissions:/);
  assert.match(release, /Recheck main and the signed tag after approval/);
  for (const issue of ['owner', 'signature', 'missing job details']) {
    const f = fixture();
    checks(f.data, f.promotion);
    const request = resume(t, f.io);
    if (issue === 'owner') request.env.GITHUB_ACTOR_ID = '124';
    if (issue === 'signature') f.commit.commit.verification.verified = false;
    if (issue === 'missing job details') {
      assert.deepEqual(await request.run(), { number: 230, merged });
      assert.match(request.summary(), /Passed.*details unavailable/i);
      assert.doesNotMatch(request.summary(), /Executed full CI|Reused verified checks/);
      assert.deepEqual(f.writes, [
        ['pulls/230/reviews', dev],
        ['pulls/230/merge', dev],
      ]);
    } else {
      await assert.rejects(request.run(), /owner request|verified release/);
      assert.deepEqual(f.writes, []);
      assert.match(request.summary(), /\*\*Stopped:\*\*/);
      assert.doesNotMatch(request.summary(), /Merged PR #230|approve npm|fixture/i);
    }
  }
});
