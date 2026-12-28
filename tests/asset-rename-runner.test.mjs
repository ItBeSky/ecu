import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runRename } from '../quality/rename/run.mjs';
import { verifyAssetRename } from '../quality/asset-rename.mjs';
import { plan } from './fixtures/asset-rename.mjs';
import { makeTempDir, removeDir } from './helpers.mjs';

const fake = fileURLToPath(new URL('./fixtures/rename-editor.py', import.meta.url));
const python = process.platform === 'win32' ? 'python' : 'python3';

function fixture(t, fault = '') {
  const temp = makeTempDir('ecu-v6-offline-');
  t.after(() => removeDir(temp));
  const engine = path.join(temp, 'Fake engine', 'Engine');
  function write(name, data) {
    const file = path.resolve(engine, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data);
    return createHash('sha256').update(data).digest('hex');
  }
  write(
    'Build/Build.version',
    JSON.stringify({ MajorVersion: 5, MinorVersion: 9, PatchVersion: 0, Changelist: 61469031 }),
  );
  write('Binaries/Win64/UnrealEditor-Cmd.exe', 'inert placeholder');
  const templates = {};
  for (const key of Object.keys(plan.files)) {
    if (key === plan.sibling) continue;
    templates[key] = write(
      '../Templates/TemplateResources/High/Input/Content/' + key.slice('/Game/Input/'.length) + '.uasset',
      key,
    );
  }

  const calls = [];
  function launch(exe, args, options) {
    assert.equal(exe, path.join(engine, 'Binaries/Win64/UnrealEditor-Cmd.exe'));
    assert(args.includes('-unattended') && args.includes('-nop4') && args.includes('-NoAssetRegistryCache'));
    assert(args.includes('-run=pythonscript'));
    const stage = path.basename(options.cwd);
    calls.push(stage);
    const result = spawnSync(python, ['-I', '-B', fake, fault, ...args], {
      ...options,
      stdio: 'pipe',
      encoding: 'utf8',
    });
    if (result.status !== 0) throw new Error(result.stderr || String(result.error));
    return result;
  }
  const run = (...args) => runRename(args, { temp, launch, templates });
  const preview = () => run('--live-preview', engine);
  const apply = ({ id, approval }) => run('--live-apply', engine, id, approval);
  return { temp, engine, run, preview, apply, calls, write };
}

test('refuses implicit live access, arbitrary project inputs and a different build before launch', (t) => {
  const f = fixture(t);
  assert.throws(() => f.run(), /usage/i);
  assert.throws(() => f.run('--live-preview', f.engine, 'Other.uproject'), /usage/i);
  assert.throws(() => f.apply({ id: '../outside', approval: '0'.repeat(64) }), /run id/i);
  f.write('Build/Build.version', '{}');
  assert.throws(f.preview, /build/i);
  assert.deepEqual(f.calls, []);
});

test('rejects changed template bytes before starting setup', (t) => {
  const f = fixture(t);
  f.write('../Templates/TemplateResources/High/Input/Content/IMC_MouseLook.uasset', 'drift');
  assert.throws(f.preview, /template/i);
  assert.deepEqual(f.calls, []);
});

test('offline editor double exercises preview, refusal, one simulated rename, repeat and snapshot recovery', (t) => {
  const f = fixture(t);
  const gate = f.preview();
  assert.deepEqual(f.calls, ['seed', 'preview']);
  assert.deepEqual(gate.scope, {
    conflictSetup: plan.to,
    renameSaves: [plan.to, plan.owner],
    recovery: 'snapshot',
  });
  assert.match(gate.approval, /^[0-9a-f]{64}$/);
  assert.throws(() => f.apply({ ...gate, approval: '0'.repeat(64) }), /approval/i);
  assert.deepEqual(f.calls, ['seed', 'preview']);
  const report = f.apply(gate);
  assert.equal(report.approval, gate.approval);
  assert.equal(report.identity.offline, true);
  verifyAssetRename({ ...plan, files: gate.preview.files }, report);
  assert.deepEqual(f.calls, ['seed', 'preview', 'occupy', 'conflict', 'apply', 'reload', 'restore']);
  const root = path.join(f.temp, gate.id);
  const inventory = (folder) => fs.readdirSync(path.join(root, 'restore', folder, 'Input/Actions'));
  assert(inventory('BeforeRecovery').includes('IA_MouseLook_V6.uasset'));
  assert(inventory('Content').includes('IA_MouseLook.uasset'));
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'report.json'))).passed, true);
  assert.throws(() => f.apply(gate), /EEXIST|already/i);
  assert.equal(f.calls.length, 7);
});

test('snapshot drift after preview blocks the conflict setup and all subsequent writes', (t) => {
  const f = fixture(t);
  const gate = f.preview();
  fs.appendFileSync(path.join(f.temp, gate.id, 'preview/Content/BatchOld/IMC_Default.uasset'), 'drift');
  assert.throws(() => f.apply(gate), /snapshot/i);
  assert.deepEqual(f.calls, ['seed', 'preview']);
});

const missingTicket = /RuntimeError: Missing fixture ticket\r?\n?$/;

test('a traceback from the fixtures directory is not a missing ticket', () => {
  assert.doesNotMatch('  File "tests\\fixtures\\rename-editor.py", line 16\r\nAssertionError\r\n', missingTicket);
});

test('an equivalent absolute project path passes the preview guard', (t) => {
  const f = fixture(t, 'project-alias');
  f.preview();
  assert.deepEqual(f.calls, ['seed', 'preview']);
});

for (const [fault, last, reason] of [
  ['missing-ticket', 'seed', missingTicket],
  ['wrong-project', 'seed', /RuntimeError: Invalid fixture request\r?\n?$/],
  ['soft-only', 'preview', /binding/i],
  ['extra-owner', 'preview', /referencer/i],
  ['dirty', 'conflict', /dirty/i],
  ['conflict-write', 'conflict', /writes/i],
  ['conflict-attempt', 'conflict', /attempt/i],
  ['changed-request', 'apply', /RuntimeError: Changed fixture request/],
  ['bad-log', 'conflict', /log/i],
  ['redirector', 'apply', /old path|redirector/i],
  ['failed-save', 'apply', /save failed/i],
  ['sibling-drift', 'apply', /unexpected package/i],
  ['stale-binding', 'reload', /binding|context/i],
  ['wrong-recovery', 'restore', /binding|context/i],
]) {
  test('stops at ' + last + ' on ' + fault, (t) => {
    const f = fixture(t, fault);
    assert.throws(() => f.apply(f.preview()), reason);
    assert.equal(f.calls.at(-1), last);
    assert.equal(f.calls.filter((s) => s === last).length, 1);
    const id = fs.readdirSync(f.temp).find((name) => name.startsWith('ecu-v6-'));
    assert.equal(JSON.parse(fs.readFileSync(path.join(f.temp, id, 'report.json'))).passed, false);
    if (fault === 'changed-request') {
      assert(!fs.existsSync(path.join(f.temp, id, 'apply/Content/Input/Actions/IA_MouseLook_V6.uasset')));
    } else if (last === 'apply') {
      const partial = JSON.parse(fs.readFileSync(path.join(f.temp, id, 'apply/result.json')));
      assert(!partial.attempts.some((event) => event.package === plan.owner));
    }
  });
}
