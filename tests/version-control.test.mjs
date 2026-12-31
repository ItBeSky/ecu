import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const script = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));

function fixture(t) {
  const workspace = makeTempDir('ecu worktree ');
  t.after(() => removeDir(workspace));
  const dir = path.join(workspace, 'Game');
  const project = makeUnrealProject(dir, { name: 'Harbor' });
  function select(request, detect = false) {
    const result = spawnSync(process.execPath, [script, ...(detect ? ['--detect'] : [])], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, PATH: '' },
      input: JSON.stringify({ project, workspace, ...request }),
    });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  }
  return { workspace, dir, project, select };
}

test('known UE 5.9 project outside ECU keeps its confirmed Git worktree without another prompt', (t) => {
  const { workspace, dir, project, select } = fixture(t);
  fs.writeFileSync(path.join(workspace, '.git'), 'gitdir: ../private/.git/worktrees/Harbor\n');
  const source = 'Source/Harbor/Door.cpp';
  fs.mkdirSync(path.join(dir, 'Source/Harbor'), { recursive: true });
  fs.writeFileSync(path.join(dir, source), '// existing user code');
  const request = { paths: [source], confirmed: [{ path: '.', provider: 'git' }] };
  const result = select(request, true);
  assert.equal(result.project, project);
  assert.deepEqual(result.files, [{ path: source, status: 'confirmed', provider: 'git', root: workspace }]);
  assert.equal(result.question, null);
  const reuse = select({ ...request, confirmed: [{ ...request.confirmed[0], root: '.' }] });
  assert.deepEqual(reuse, result);
  assert.equal(fs.readFileSync(path.join(dir, source), 'utf8'), '// existing user code');
  assert.deepEqual(fs.readdirSync(dir).sort(), ['Harbor.uproject', 'Source']);
});

test('mixed Git and Lore scopes ask once about an ambiguous plugin without guessing its owner', (t) => {
  const { workspace, dir, select } = fixture(t);
  fs.mkdirSync(path.join(workspace, '.git'));
  fs.mkdirSync(path.join(dir, '.lore'));
  const plugin = 'Plugins/Doors/Doors.uplugin';
  const paths = ['Source/Door.cpp', 'Content/BP_Door.uasset', plugin];
  const confirmed = [
    { path: 'Source', provider: 'git' },
    { path: 'Content', provider: 'lore' },
  ];
  const { files, question } = select({ paths, confirmed }, true);
  assert.deepEqual(files.slice(0, 2), [
    { path: paths[0], status: 'confirmed', provider: 'git', root: workspace },
    { path: paths[1], status: 'confirmed', provider: 'lore', root: dir },
  ]);
  assert.equal(files[2].status, 'unresolved');
  assert.equal(files[2].provider, undefined);
  assert.deepEqual(files[2].candidates.map((c) => c.provider).sort(), ['git', 'lore']);
  assert.match(question, /Plugins\/Doors\/Doors\.uplugin/);
  assert.equal(question.match(/\?/g)?.length, 1);
  assert.doesNotMatch(question, /Door\.cpp|BP_Door/);
  const overlap = select({
    paths: [plugin],
    confirmed: [
      { path: 'Plugins', provider: 'git' },
      { path: 'Plugins/Doors', provider: 'lore' },
    ],
  });
  assert.equal(overlap.files[0].status, 'unresolved');
  assert.match(overlap.files[0].reason, /overlap/i);
  const boundary = select({
    paths: ['ContentExtra/Test.uasset', '../Outside.uasset', 'Source/Bad\nName.cpp'],
    confirmed,
  });
  assert.deepEqual(
    boundary.files.map((f) => f.status),
    ['unresolved', 'unresolved', 'unresolved'],
  );
  assert.match(boundary.files[1].reason, /outside|relative/i);
  assert.match(boundary.files[2].reason, /relative/i);
});

test('unknown, declined and unmanaged paths never initialize, connect, persist or silently choose a provider', (t) => {
  const { dir, workspace, select } = fixture(t);
  const paths = ['Content/New.umap'];
  const unknown = select({ paths }, true);
  assert.equal(unknown.files[0].status, 'unresolved');
  assert.deepEqual(unknown.files[0].candidates, []);
  for (const choice of ['Lore', 'Git', 'LFS', 'Perforce', 'SVN', 'Plastic SCM', 'other', 'none'])
    assert.ok(unknown.question.includes(choice), choice);
  fs.mkdirSync(path.join(dir, '.plastic'));
  fs.mkdirSync(path.join(dir, '.svn'));
  fs.writeFileSync(path.join(dir, '.p4config'), 'do not echo this');
  assert.deepEqual(select({ paths }).files[0].candidates, []);
  const suggestion = select({ paths }, true);
  assert.deepEqual(suggestion.files[0].candidates.map((c) => c.provider).sort(), ['perforce', 'plastic', 'svn']);
  assert.equal(suggestion.files[0].status, 'unresolved');
  assert.doesNotMatch(JSON.stringify(suggestion), /do not echo this/);
  const declined = select({ paths, declined: true }, true);
  assert.equal(declined.question, null);
  assert.equal(declined.files[0].status, 'unresolved');
  assert.deepEqual(declined.files[0].candidates, []);
  const none = select({ paths, confirmed: [{ path: '.', provider: 'none' }] }, true);
  assert.equal(none.question, null);
  assert.deepEqual(none.files, [{ path: paths[0], status: 'unmanaged', provider: 'none' }]);
  assert.equal(select({ paths }).files[0].status, 'unresolved');
  assert.deepEqual(fs.readdirSync(workspace), ['Game']);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['.p4config', '.plastic', '.svn', 'Harbor.uproject']);
});
