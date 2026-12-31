import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const script = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const blueprint = 'Content/BP_Door.uasset';
const map = 'Content/Maps/Yard.umap';
const actor = 'Content/__ExternalActors__/Maps/Yard/1/AB/Door.uasset';
const source = 'Source/Unrelated.cpp';

function fixture(t, contentProvider = 'lore') {
  const dir = makeTempDir('ecu status ');
  t.after(() => removeDir(dir));
  const project = makeUnrealProject(dir, { name: 'Harbor' });
  const confirmed = [
    { path: 'Content', provider: contentProvider, root: '.' },
    { path: 'Source', provider: 'git', root: '.' },
  ];
  function seed(name, text) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  // Opaque sentinels. The helper must never need to open a provider database or edit a package.
  seed('.git/index', 'staged source');
  seed('.lore/pending', 'pending work');
  function asset(name) {
    seed(name, 'saved package');
    return {
      path: name,
      provider: contentProvider,
      root: dir,
      state: {
        freshness: 'current',
        query: {
          filename: path.join(dir, name).replaceAll('\\', '/'),
          isValid: true,
          isUnknown: false,
          isSourceControlled: true,
          isCurrent: true,
          isAdded: false,
          isDeleted: false,
          isIgnored: false,
          isModified: false,
          isConflicted: false,
          isCheckedOut: false,
          isCheckedOutOther: false,
        },
      },
      editor: { freshness: 'current', dirty: false },
      lock: { source: 'provider', freshness: 'current', state: 'unlocked' },
    };
  }
  function snapshot(folder = dir) {
    return fs.readdirSync(folder, { withFileTypes: true }).map((entry) => {
      const file = path.join(folder, entry.name);
      return [entry.name, entry.isDirectory() ? snapshot(file) : fs.readFileSync(file)];
    });
  }
  function report(paths, files, externalPackages = {}) {
    const input = JSON.stringify({ project, paths, confirmed, externalPackages, evidence: { project, files } });
    const before = snapshot();
    const result = spawnSync(process.execPath, [script, '--status'], {
      input,
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, PATH: '' },
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(snapshot(), before);
    assert.equal(
      JSON.stringify({ project, paths, confirmed, externalPackages, evidence: { project, files } }),
      input,
    );
    const out = JSON.parse(result.stdout);
    assert.equal(out.readOnly, true);
    return Object.fromEntries(out.files.map((row) => [row.path, row]));
  }
  return { dir, seed, asset, report };
}

test('clean target reports current UE evidence without changing packages, staging or pending work', (t) => {
  const { asset, report } = fixture(t);
  const data = asset(blueprint);
  data.state.query.isCheckedOut = true;
  data.lock.state = 'self';
  const row = report([blueprint], [data])[blueprint];
  assert.equal(row.provider, 'lore');
  assert.equal(row.report.local, 'clean');
  assert.equal(row.report.conflict, 'none');
  assert.equal(row.report.checkout, 'self');
  assert.equal(row.report.revision, 'current');
  assert.equal(row.report.lock.state, 'self');
  assert.equal(row.report.editor.state, 'clean');
  assert.equal(row.report.source, 'QueryStates');
  assert.equal(row.report.freshness, 'current');
  assert.deepEqual(row.report.attention, []);
});

test('Git tracking is not checkout ownership or remote sync, and LFS lock evidence stays independent', (t) => {
  const { asset, report } = fixture(t, 'git');
  const data = asset(blueprint);
  // UE 5.9's bundled Git plugin sets both flags for an ordinary tracked file.
  data.state.query.isCheckedOut = true;
  data.lock = { source: 'git-lfs', freshness: 'current', state: 'other', owner: 'alex' };
  for (const state of [data.state, { freshness: 'current', gitXY: 'clean' }]) {
    const result = report([blueprint], [{ ...data, state }])[blueprint].report;
    assert.equal(result.local, 'clean');
    assert.equal(result.checkout, 'unsupported');
    assert.equal(result.checkoutOwner, undefined);
    assert.equal(result.revision, 'unknown');
    assert.deepEqual(result.lock, data.lock);
    assert.match(result.attention.join(' '), /locked by another user/i);
  }
  Object.assign(data.state.query, {
    isModified: true,
    isConflicted: true,
    isCheckedOutOther: true,
    checkedOutOther: 'alex',
  });
  data.lock.freshness = 'stale';
  const stale = report([blueprint], [data])[blueprint].report;
  assert.equal(stale.local, 'modified');
  assert.equal(stale.conflict, 'conflicted');
  assert.equal(stale.checkout, 'unsupported');
  assert.equal(stale.checkoutOwner, undefined);
  assert.equal(stale.lock.state, 'unknown');
  assert.equal(stale.lock.owner, undefined);
  data.lock = { source: 'git-lfs', freshness: 'current', state: 'other', owner: 'bad\nalias' };
  assert.equal(report([blueprint], [data])[blueprint].report.lock.owner, 'unknown');
});

test('existing work stays separate and a conflicting external actor holds its map edit', (t) => {
  const { dir, seed, asset, report } = fixture(t);
  const door = asset(blueprint);
  door.editor.dirty = true;
  const yard = asset(map);
  const external = asset(actor);
  Object.assign(external.state.query, { isConflicted: true, isCheckedOutOther: true, checkedOutOther: 'alex' });
  external.lock = { source: 'provider', freshness: 'current', state: 'other', owner: 'alex' };
  seed(source, 'unrelated change');
  const staged = {
    path: source,
    provider: 'git',
    root: dir,
    state: { freshness: 'current', gitXY: 'M ' },
    lock: { source: 'policy', freshness: 'current', state: 'not-required' },
  };
  const rows = report([blueprint, source, map], [external, staged, yard, door], { [map]: [actor] });
  assert.equal(rows[blueprint].report.editor.state, 'unsaved');
  assert.equal(rows[blueprint].report.local, 'clean');
  assert.match(rows[blueprint].report.attention.join(' '), /unsaved/i);
  assert.equal(rows[source].report.local, 'staged');
  assert.equal(rows[source].report.lock.state, 'not-required');
  assert.equal(rows[source].report.editor.state, 'not-required');
  assert.equal(rows[actor].report.checkoutOwner, 'alex');
  assert.equal(rows[actor].report.lock.owner, 'alex');
  assert.equal(rows[actor].report.conflict, 'conflicted');
  assert.match(rows[actor].report.attention.join(' '), /conflict/i);
  assert.equal(rows[map].report.local, 'clean');
  assert.deepEqual(rows[map].report.affectedBy, [actor]);
  assert.ok(!JSON.stringify(rows[map]).includes(source));
});

test('offline, stale and missing evidence stay unknown only where needed, with no retry', (t) => {
  const { asset, report } = fixture(t);
  const records = ['Offline', 'Stale', 'NoEditor', 'Independent', 'Mismatch', 'Unsupported', 'NoLock'].map(
    (name) => asset('Content/' + name + '.uasset'),
  );
  const [offline, stale, missing, independent, mismatch, unsupported, noLock] = records;
  // A contradictory "unlocked" result cannot override an offline provider.
  offline.state.freshness = 'offline';
  stale.lock = { source: 'provider', state: 'other', owner: 'former-owner', freshness: 'stale' };
  delete missing.editor;
  mismatch.state.query.filename = independent.state.query.filename;
  unsupported.lock = { source: 'policy', state: 'unsupported', freshness: 'current' };
  delete noLock.lock;
  const rows = report(
    records.map((r) => r.path),
    records,
  );
  const status = (row) => rows[row.path].report;
  assert.equal(status(offline).local, 'unknown');
  assert.equal(status(offline).conflict, 'unknown');
  assert.equal(status(offline).lock.state, 'unknown');
  assert.equal(status(offline).editor.state, 'clean');
  assert.equal(status(stale).local, 'clean');
  assert.equal(status(stale).lock.state, 'unknown');
  assert.equal(status(stale).lock.freshness, 'stale');
  assert.equal(status(stale).lock.owner, undefined);
  assert.equal(status(missing).editor.state, 'unknown');
  assert.equal(status(missing).lock.state, 'unlocked');
  assert.equal(status(mismatch).local, 'unknown');
  assert.equal(status(unsupported).lock.state, 'unsupported');
  assert.equal(status(noLock).checkout, 'none');
  assert.equal(status(noLock).lock.state, 'unknown');
  for (const entry of [offline, stale, missing, mismatch, unsupported, noLock])
    assert.ok(status(entry).attention.length);
  assert.deepEqual(status(independent).attention, []);
});
