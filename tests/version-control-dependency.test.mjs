import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const entry = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const folder = 'Plugins/OpenVoxel';
const dependency = {
  host: 'TestProject1.uproject',
  engine: '5.9',
  plugin: folder + '/OpenVoxel.uplugin',
  provider: 'git',
  repository: 'studio/OpenVoxel',
  usage: 'development',
  revisionId: 'a'.repeat(40),
  versionName: '0.1.0',
  content: true,
  requiresBuild: true,
};

function review(t, { missing = false, revisionId = dependency.revisionId, changes = [] } = {}) {
  const workspace = makeTempDir('ecu dependency ');
  t.after(() => removeDir(workspace));
  const dir = path.join(workspace, 'Game');
  const project = makeUnrealProject(dir, { name: 'TestProject1' });
  const root = path.join(dir, folder);
  fs.mkdirSync(path.join(dir, '.lore'));
  const request = {
    project,
    workspace,
    dependency,
    confirmed: [
      { path: '.', provider: 'lore', root: 'Game', exclude: [folder] },
      { path: folder, provider: 'git', root: 'Game/' + folder },
    ],
  };
  if (!missing) {
    fs.mkdirSync(path.join(root, 'Source'), { recursive: true });
    fs.mkdirSync(path.join(root, 'Content'));
    fs.writeFileSync(path.join(root, '.git'), 'gitdir: ../../private-pointer/worktrees/voxel\n');
    fs.writeFileSync(
      path.join(dir, dependency.plugin),
      JSON.stringify({
        FileVersion: 3,
        Version: 1,
        VersionName: '0.1.0',
        CanContainContent: true,
        Modules: [{ Name: 'OpenVoxelRuntime', Type: 'Runtime' }],
      }),
    );
    fs.writeFileSync(
      path.join(root, 'Source', 'Voxel.cpp'),
      changes.length ? 'preserve local work' : 'tracked source',
    );
    request.evidence = {
      project,
      workspace,
      root,
      provider: 'git',
      repository: dependency.repository,
      freshness: 'current',
      complete: true,
      revisionId,
      changes,
    };
  }
  const snapshot = () =>
    fs
      .readdirSync(workspace, { recursive: true })
      .sort()
      .map((name) => {
        const file = path.join(workspace, name);
        return [name, fs.lstatSync(file).isFile() ? fs.readFileSync(file) : null];
      });
  const before = snapshot();
  const result = spawnSync(process.execPath, [entry, '--restore-plan', '--detect'], {
    cwd: dir,
    env: { ...process.env, PATH: '' },
    encoding: 'utf8',
    input: JSON.stringify(request),
  });
  assert.deepEqual(snapshot(), before);
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout + result.stderr, /private-pointer|preserve local work/);
  const report = JSON.parse(result.stdout);
  assert.equal(report.readOnly, true);
  assert.equal(report.executed, false);
  return report;
}

test('matching OpenVoxel dependency is recognized without reinstalling or updating', (t) => {
  const report = review(t);
  assert.equal(report.decision, 'matched');
  assert.equal(report.currentRevision, dependency.revisionId);
  assert.deepEqual(report.dependency, dependency);
  assert.deepEqual(report.steps, []);
});

test('a missing checkout or wrong commit at the same version produces an exact restoration plan', (t) => {
  for (const options of [{ missing: true }, { revisionId: 'b'.repeat(40) }]) {
    const report = review(t, options);
    assert.equal(report.decision, 'restore-plan');
    assert.equal(report.currentRevision, options.revisionId ?? null);
    assert.equal(report.dependency.revisionId, dependency.revisionId);
    const steps = report.steps.join(' ');
    assert.ok(steps.includes(dependency.repository));
    assert.ok(steps.includes(dependency.revisionId));
    assert.ok(steps.includes(folder));
    assert.match(steps, /verif/i);
  }
});

test('local work blocks replacement even when the desired commit differs', (t) => {
  const report = review(t, {
    revisionId: 'b'.repeat(40),
    changes: ['modified', 'staged', 'untracked', 'unsaved'],
  });
  assert.equal(report.decision, 'blocked');
  assert.match(report.reason, /local work/i);
  assert.equal(report.currentRevision, 'b'.repeat(40));
  assert.equal(report.dependency.revisionId, dependency.revisionId);
  assert.deepEqual(report.steps, []);
});
