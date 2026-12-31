import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const script = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const prefix = 'SourceControl.SourceControlHelpers.';
const current = { authorized: true, restricted: false, freshness: 'current' };
const editor = {
  ...current,
  via: 'unreal-mcp',
  instance: 'yard-editor',
  engineVersion: '5.9.0',
  query: { Enabled: 'Yes', Connected: 'Yes' },
  tools: {
    [prefix + 'QueryStates']: 'Read',
    [prefix + 'CheckOut']: 'Write',
    [prefix + 'CreateChangelist']: 'Write',
    [prefix + 'Sync']: 'Write',
    [prefix + 'Revert']: 'Execute',
    [prefix + 'Add']: 'Read', // Incorrect access mode.
    'Other.Toolset.Add': 'Write',
  },
};
const native = { ...current, via: 'native', client: 'git', available: true, operations: ['status', 'commit'] };

function fixture(t) {
  const root = makeTempDir('ecu routes ');
  t.after(() => removeDir(root));
  const project = makeUnrealProject(root, { name: 'Yard' });
  const request = { project, paths: [], confirmed: [], evidence: { project, workspace: root, files: [] } };
  function add(provider, connection, overrides = {}, file = 'Target' + request.paths.length + '.uasset') {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), 'unchanged');
    request.paths.push(file);
    request.confirmed.push({ path: file, provider, root: '.' });
    request.evidence.files.push({ path: file, provider, root, connection, ...overrides });
  }
  function run(...args) {
    const snapshot = () =>
      fs
        .readdirSync(root, { recursive: true })
        .sort()
        .map((name) => {
          const target = path.join(root, name);
          return [name, fs.statSync(target).isFile() ? fs.readFileSync(target) : null];
        });
    const before = snapshot();
    const result = spawnSync(process.execPath, [script, ...args], {
      cwd: root,
      input: JSON.stringify(request),
      encoding: 'utf8',
      env: { ...process.env, PATH: '' },
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(snapshot(), before);
    assert.doesNotMatch(result.stdout + result.stderr, /private-value/);
    const out = JSON.parse(result.stdout);
    if (args.includes('--capabilities')) assert.equal(out.readOnly, true);
    return out.files;
  }
  return { root, request, add, run };
}

test('connected UE 5.9 selects only matching MCP tools and provider capabilities', (t) => {
  const providers = ['plastic', 'lore', 'git', 'perforce', 'svn'];
  const changes = providers.map((provider) => {
    const { request, add, run } = fixture(t);
    request.editorInstance = editor.instance;
    request.evidence.editorProvider = provider;
    const connection = { ...editor, checkoutSupported: provider !== 'lore' };
    add(provider, connection);
    if (provider === 'lore') {
      add(provider, connection, {}, 'Source/Yard.cpp');
      request.confirmed = [{ path: '.', provider, root: '.' }];
    }
    const [row, code] = run('--capabilities', '--status');
    if (provider === 'lore') {
      assert.equal(code.provider, 'lore');
      assert.deepEqual(code.capabilities, row.capabilities);
    }
    assert.equal(row.capabilities.route, 'unreal-mcp');
    assert.deepEqual(row.capabilities.reads, ['QueryStates']);
    assert.equal(row.report.freshness, 'missing');
    return row.capabilities.changes;
  });
  assert.deepEqual(changes[0], ['CheckOut', 'CreateChangelist', 'Revert']);
  assert.deepEqual(changes[1], ['Revert', 'Sync']);
  assert.deepEqual(changes[2], ['Revert']);
  assert.deepEqual(changes[3], changes[0]);
  assert.deepEqual(changes[4], ['CheckOut', 'Revert']);
});

test('an external agent selects an independently authorized native client without launching it', (t) => {
  const { add, run } = fixture(t);
  add('git', { ...native, operations: ['status', 'commit', 'checkout', 'lock', 'private-value'] });
  add('git', { ...native, client: 'git-lfs', operations: ['locks', 'lock', 'commit'] });
  add('lore', { ...native, client: 'lore', operations: ['status', 'commit'] }, {}, 'Source/Yard.cpp');
  add('plastic', { ...native, client: 'cm', operations: ['status', 'checkout'] });
  assert.ok(run().every((row) => row.status === 'confirmed' && !row.capabilities));
  const rows = run('--capabilities');
  assert.deepEqual(
    rows.map((row) => row.capabilities),
    [
      { route: 'native', client: 'git', reads: ['status'], changes: ['commit'] },
      { route: 'native', client: 'git-lfs', reads: ['locks'], changes: ['lock'] },
      { route: 'native', client: 'lore', reads: ['status'], changes: ['commit'] },
      { route: 'native', client: 'cm', reads: ['status'], changes: ['checkout'] },
    ],
  );
});

test('missing, disconnected or restricted tools block selection without a fallback or a write', (t) => {
  const { root, request, add, run } = fixture(t);
  request.editorInstance = editor.instance;
  request.evidence.editorProvider = 'perforce';
  add('perforce', undefined);
  add('perforce', { ...editor, query: { Enabled: 'Yes', Connected: 'No' } });
  add('perforce', { ...editor, restricted: true, fallback: native });
  add('perforce', { ...editor, instance: 'different-editor' });
  add('perforce', { ...editor, engineVersion: '5.8' });
  add('perforce', { ...editor, tools: {} });
  add('perforce', { ...editor, tools: { [prefix + 'CheckOut']: 'Read' } });
  add('lore', { ...editor, checkoutSupported: true });
  add('git', { ...native, restricted: true });
  add('git', { ...native, available: false });
  add('git', { ...native, authorized: false });
  add('git', { ...native, freshness: 'stale' });
  add('git', { ...native, error: 'private-value' });
  add('git', native, { root: path.dirname(root) });
  add('git', native, { provider: 'lore' });
  add('git', { ...native, client: 'cm' });
  add('git', { ...native, operations: ['lock'] });
  add('git', native);
  request.evidence.files.push(request.evidence.files.at(-1));
  const rows = run('--capabilities');
  assert.equal(rows.length, request.paths.length);
  for (const { capabilities } of rows) {
    assert.equal(capabilities.route, null);
    assert.deepEqual(capabilities.reads, []);
    assert.deepEqual(capabilities.changes, []);
    assert.ok(capabilities.reason);
  }
  assert.match(rows[1].capabilities.reason, /connect/i);
  assert.match(rows[2].capabilities.reason, /restrict/i);
  request.evidence.workspace = path.dirname(root);
  request.evidence.files[0].connection = editor;
  assert.equal(run('--capabilities')[0].capabilities.route, null);
});
