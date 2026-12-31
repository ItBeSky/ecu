import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const script = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const plugin = 'Plugins/OpenVoxel';
const hostFile = 'Source/TestProject1.cpp';
const pluginFile = plugin + '/Source/Voxel.cpp';
const asset = plugin + '/Content/Stone.uasset';
const host = { path: '.', provider: 'lore', root: 'Game' };
const parent = { ...host, exclude: [plugin] };
const child = { path: plugin, provider: 'git', root: 'Game/' + plugin };

function fixture(t) {
  const workspace = makeTempDir('ecu ownership ');
  t.after(() => removeDir(workspace));
  const dir = path.join(workspace, 'Game');
  const project = makeUnrealProject(dir, { name: 'TestProject1' });
  const nested = path.join(dir, plugin);
  fs.mkdirSync(path.join(dir, '.lore'));
  for (const file of [hostFile, pluginFile, asset, plugin + '/OpenVoxel.uplugin']) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), 'unsaved elsewhere');
  }
  const git = path.join(nested, '.git');
  fs.writeFileSync(git, 'gitdir: ../../../../private-pointer/worktrees/voxel\n');
  function snapshot() {
    return fs
      .readdirSync(workspace, { recursive: true })
      .sort()
      .map((file) => {
        const full = path.join(workspace, file);
        return [file, fs.lstatSync(full).isFile() ? fs.readFileSync(full) : null];
      });
  }
  function select(paths, confirmed, options = {}) {
    const before = snapshot();
    const result = spawnSync(process.execPath, [script, '--detect', '--status'], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, PATH: '' },
      input: JSON.stringify({ project, workspace, paths, confirmed, ...options }),
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(snapshot(), before);
    assert.doesNotMatch(result.stdout + result.stderr, /private-pointer/);
    const output = JSON.parse(result.stdout);
    assert.equal(output.readOnly, true);
    return output;
  }
  return { dir, nested, git, select };
}

test('explicit exclusion keeps TestProject1 in Lore and the entire OpenVoxel worktree in Git', (t) => {
  const { dir, nested, select } = fixture(t);
  const paths = [
    hostFile,
    'TestProject1.uproject',
    'Plugins/OpenVoxelExtra/Code.cpp',
    plugin + '/OpenVoxel.uplugin',
    pluginFile,
    asset,
  ];
  const result = select(paths, [child, parent]);
  assert.equal(result.question, null);
  assert.deepEqual(
    result.files.map(({ status, provider, root }) => [status, provider, root]),
    [...Array(3).fill(['confirmed', 'lore', dir]), ...Array(3).fill(['confirmed', 'git', nested])],
  );
});

test('unconfirmed nested ownership asks once for the plugin and leaves host files resolved', (t) => {
  const { select } = fixture(t);
  for (const mapping of [host, parent]) {
    const result = select([hostFile, pluginFile, asset], [mapping]);
    assert.equal(result.files[0].provider, 'lore');
    for (const file of result.files.slice(1)) {
      assert.equal(file.status, 'unresolved');
      assert.equal(file.provider, undefined);
    }
    assert.match(result.question, /Plugins\/OpenVoxel\b/);
    assert.match(result.question, /Git/);
    assert.match(result.question, /Lore/);
    assert.doesNotMatch(result.question, /Voxel\.cpp|Stone\.uasset|TestProject1\.cpp/);
    assert.equal(result.question.match(/\?/g)?.length, 1);
  }
  const declined = select([pluginFile], [parent], { declined: true });
  assert.equal(declined.question, null);
  assert.equal(declined.files[0].status, 'unresolved');
});

test('overlap, changed repository boundaries and unsafe paths cannot inherit ownership', (t) => {
  const { select, nested, git } = fixture(t);
  const refuse = (confirmed, file = pluginFile) => {
    const [row] = select([file], confirmed).files;
    assert.equal(row.status, 'unresolved', file + ' must have no effective owner');
    assert.equal(row.provider, undefined);
  };
  refuse([host, child]);
  refuse([parent, child, { ...child, provider: 'svn' }]);
  refuse([parent, child], plugin + '/../Elsewhere.cpp');
  refuse([parent, child], plugin + '/.git');
  refuse([parent, child], 'Source/Bad\nName.cpp');
  refuse([parent, { ...child, root: 'Game' }]);
  fs.mkdirSync(path.join(nested, 'Source', '.git'));
  refuse([parent, child]);
  fs.unlinkSync(git);
  refuse([parent], asset);
  refuse([parent, child], asset);
  fs.mkdirSync(path.join(nested, '.svn'));
  refuse([parent, child], asset);
});
