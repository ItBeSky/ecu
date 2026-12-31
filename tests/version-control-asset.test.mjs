import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const entry = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const plugin = 'Plugins/OpenVoxel';
const descriptor = plugin + '/OpenVoxel.uplugin';
const material = 'Materials/M_Terrain.uasset';

function plan(t, intent) {
  const host = makeTempDir('ecu asset plan ');
  t.after(() => removeDir(host));
  const project = makeUnrealProject(host, { name: 'TestProject1' });
  const checkout = path.join(host, plugin);
  fs.mkdirSync(path.join(host, '.lore'));
  fs.mkdirSync(checkout, { recursive: true });
  fs.writeFileSync(path.join(checkout, '.git'), 'gitdir: ../private-pointer\n');
  fs.writeFileSync(
    path.join(host, descriptor),
    JSON.stringify({
      FileVersion: 3,
      FriendlyName: 'Voxel Tools',
      CanContainContent: true,
    }),
  );
  const request = {
    project,
    confirmed: [
      { path: '.', root: '.', provider: 'lore', exclude: [plugin] },
      { path: plugin, root: plugin, provider: 'git' },
    ],
    asset: { plugin: descriptor, path: material, ...intent },
  };
  const snapshot = () =>
    fs
      .readdirSync(host, { recursive: true })
      .sort()
      .map((name) => {
        const file = path.join(host, name);
        return [name, fs.lstatSync(file).isFile() ? fs.readFileSync(file) : null];
      });
  const before = snapshot();
  const result = spawnSync(process.execPath, [entry, '--asset-plan', '--detect'], {
    cwd: host,
    encoding: 'utf8',
    input: JSON.stringify(request),
    env: { ...process.env, PATH: '' },
  });
  assert.deepEqual(snapshot(), before);
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout, /private-pointer/);
  const report = JSON.parse(result.stdout);
  assert.equal(report.readOnly, true);
  assert.equal(report.executed, false);
  return { report, host, checkout };
}

test('a reusable material belongs to the OpenVoxel plugin and its Git worktree', (t) => {
  const { report, checkout } = plan(t, {
    purpose: 'development',
    scope: 'reusable',
    references: ['/OpenVoxel/Textures/T_Rock'],
  });
  assert.equal(report.decision, 'planned');
  assert.equal(report.question, null);
  assert.deepEqual(report.destination, {
    package: '/OpenVoxel/Materials/M_Terrain',
    path: plugin + '/Content/' + material,
    provider: 'git',
    root: checkout,
  });
  assert.match(report.reason, /reusable/i);
});

test('a game-specific material that uses OpenVoxel belongs to the Lore host', (t) => {
  const { report, host } = plan(t, {
    purpose: 'consumer',
    scope: 'project',
    references: ['/OpenVoxel/Materials/M_Master'],
  });
  assert.equal(report.decision, 'planned');
  assert.equal(report.question, null);
  assert.deepEqual(report.destination, {
    package: '/Game/Materials/M_Terrain',
    path: 'Content/' + material,
    provider: 'lore',
    root: host,
  });
  assert.match(report.reason, /project/i);
});

test('ambiguous use asks once before choosing a package even in a development host', (t) => {
  const { report } = plan(t, { purpose: 'development' });
  assert.equal(report.decision, 'clarify');
  assert.equal(report.destination, null);
  assert.match(report.question, /M_Terrain/);
  assert.match(report.question, /OpenVoxel/);
  assert.match(report.question, /TestProject1/);
  assert.equal(report.question.match(/\?/g)?.length, 1);
});
