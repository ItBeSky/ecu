import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const entry = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const plugin = 'Plugins/OpenVoxel';
const material = plugin + '/Content/M_Terrain.uasset';
const host = 'TestProject1.uproject';
const sibling = 'Plugins/OpenVoxelExtra/Content/M_Game.uasset';
const config = 'Config/DefaultEngine.ini';
const pending = 'Source/Pending.cpp';
const generated = 'Intermediate/Generated.cpp';
const extra = 'Source/Unrelated.cpp';
const excluded = '/Plugins/OpenVoxel/';

function review(t, { rule, paths, inventory, sensitive = false }) {
  const root = makeTempDir('ecu submission ');
  t.after(() => removeDir(root));
  const project = makeUnrealProject(root, { name: 'TestProject1' });
  function seed(name, value) {
    const file = path.join(root, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, value);
  }
  seed('.lore/pending', 'preserve pending state');
  seed(plugin + '/.git', 'gitdir: ../private-pointer\n');
  seed('.loreignore', ['Binaries/', 'Intermediate/', '*.sln', rule].join('\n'));
  for (const name of [material, sibling, pending, generated, extra]) seed(name, 'existing work');
  seed(config, '[AndroidFileServer]\nSecurityToken=' + (sensitive ? '"private-test-value"' : '') + '\n');
  const input = {
    project,
    paths,
    confirmed: [
      { path: '.', root: '.', provider: 'lore', exclude: [plugin] },
      { path: plugin, root: plugin, provider: 'git' },
    ],
    evidence: {
      project,
      workspace: root,
      provider: 'lore',
      root,
      freshness: 'current',
      complete: true,
      files: inventory.map(([file, tracking]) => ({ path: file, tracking })),
    },
  };
  const snapshot = () =>
    fs
      .readdirSync(root, { recursive: true })
      .sort()
      .map((name) => {
        const file = path.join(root, name);
        return [name, fs.lstatSync(file).isFile() ? fs.readFileSync(file) : null];
      });
  const before = snapshot();
  const result = spawnSync(process.execPath, [entry, '--submission-review', '--detect'], {
    cwd: root,
    env: { ...process.env, PATH: '' },
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  assert.deepEqual(snapshot(), before);
  assert.doesNotMatch(result.stdout + result.stderr, /private-test-value|private-pointer|preserve pending state/);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.readOnly, true);
  assert.equal(report.executed, false);
  return { report, row: (file) => report.files.find((f) => f.path === file) };
}

test('Lore submission exposes an independent OpenVoxel file despite the ECU ownership exclusion', (t) => {
  const { report, row } = review(t, {
    rule: '',
    paths: [host, material],
    inventory: [
      [host, 'untracked'],
      [material, 'untracked'],
    ],
  });
  assert.equal(report.decision, 'blocked');
  assert.deepEqual(report.unprotected, [plugin]);
  assert.equal(row(material).owner, 'git');
  assert.ok(row(material).issues.includes('different-repository'));
  assert.deepEqual(row(host).issues, []);
});

test('the exact ignore rule keeps plugin content out and preserves intended host files', (t) => {
  const paths = [host, sibling, config, '.loreignore'];
  const { report, row } = review(t, {
    rule: excluded,
    paths,
    inventory: [
      [material, 'ignored'],
      [host, 'untracked'],
      [sibling, 'tracked'],
      [config, 'untracked'],
      ['.loreignore', 'untracked'],
    ],
  });
  assert.equal(report.decision, 'reviewed');
  assert.deepEqual(report.unprotected, []);
  assert.deepEqual(report.candidates, paths);
  assert.equal(row(material).tracking, 'ignored');
  assert.equal(row(sibling).owner, 'lore');
  assert.equal(row(sibling).tracking, 'tracked');
  assert.equal(row(host).tracking, 'untracked');
});

test('staging, sensitive settings, generated or unexpected files and previously tracked plugin content block review', (t) => {
  const { report, row } = review(t, {
    rule: excluded,
    paths: [host, pending, config, generated],
    sensitive: true,
    inventory: [
      [host, 'untracked'],
      [pending, 'staged'],
      [config, 'untracked'],
      [generated, 'tracked'],
      [extra, 'untracked'],
      [material, 'tracked'],
    ],
  });
  assert.equal(report.decision, 'blocked');
  assert.deepEqual(report.unprotected, []);
  assert.ok(row(pending).issues.includes('staged'));
  assert.ok(row(config).issues.includes('sensitive'));
  assert.ok(row(generated).issues.includes('generated'));
  assert.ok(row(extra).issues.includes('unexpected'));
  assert.ok(row(material).issues.includes('different-repository'));
  assert.equal(row(material).tracking, 'tracked');
});
