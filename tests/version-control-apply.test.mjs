import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const entry = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const engine = process.env.UE_ENGINE_DIR;
const bin = engine && path.join(engine, 'Engine', 'Binaries', 'ThirdParty', 'svn', 'Win64');
const options = {
  skip: process.platform !== 'win32' || !bin ? 'Requires UE_ENGINE_DIR for the UE 5.9 Win64 SVN pilot.' : false,
  timeout: 90000,
};
const door = 'BP_Door.uasset';
const key = 'BP_Key.uasset';
const fresh = 'BP_New.uasset';

function fixture(t) {
  const dir = makeTempDir('ecu svn ');
  t.after(() => removeDir(dir));
  const root = path.join(dir, 'Yard');
  const repository = path.join(dir, 'repo');
  const url = pathToFileURL(repository).href;
  const cfg = path.join(dir, 'cfg');
  fs.mkdirSync(cfg);
  const invoke = (name, ...args) =>
    execFileSync(path.join(bin, name + '.exe'), args, {
      encoding: 'utf8',
      cwd: dir,
      windowsHide: true,
      timeout: 10000,
    });
  const svn = (...args) => invoke('svn', '--non-interactive', '--no-auth-cache', '--config-dir', cfg, ...args);
  const admin = (...args) => invoke('svnadmin', ...args);
  const seed = path.join(dir, 'seed');
  makeUnrealProject(seed, { name: 'Yard' });
  for (const name of [door, key, 'Keep.cpp']) fs.writeFileSync(path.join(seed, name), 'original ' + name);
  admin('create', repository);
  svn('import', seed, url, '-m', 'Disposable UE fixture');
  svn('checkout', url, root);
  const target = (name) => path.join(root, name);
  fs.writeFileSync(target('Keep.cpp'), 'existing unsaved source on disk');
  fs.writeFileSync(target('Pending.cpp'), 'pending user work');
  svn('add', target('Pending.cpp'));
  fs.writeFileSync(target(fresh), 'new asset');
  const unchanged = () =>
    ['Keep.cpp', 'Pending.cpp', 'Yard.uproject', door, key, fresh].map((name) => [
      name,
      fs.readFileSync(target(name)),
      ['Keep.cpp', 'Pending.cpp'].includes(name) ? svn('status', target(name)) : null,
    ]);
  const project = target('Yard.uproject');
  function request(name, operation) {
    const adding = operation === 'add';
    return {
      operation,
      project,
      paths: [name],
      confirmed: [{ provider: 'svn', path: '.', root: '.' }],
      evidence: {
        repository,
        project,
        workspace: root,
        workspaceId: 'yard',
        actor: 'artist',
        observedAt: new Date(Date.now() - 1000).toISOString(),
        files: [
          {
            provider: 'svn',
            root,
            path: name,
            connection: {
              via: 'native',
              client: 'svn',
              available: true,
              operations: [operation],
              freshness: 'current',
              authorized: true,
              restricted: false,
            },
            state: {
              revisionId: '1',
              freshness: 'current',
              query: {
                filename: target(name),
                isValid: true,
                isUnknown: false,
                isSourceControlled: !adding,
                isCurrent: true,
                isConflicted: false,
                isCheckedOut: false,
                isCheckedOutOther: false,
                isAdded: false,
                isModified: false,
                isIgnored: false,
                isDeleted: false,
              },
            },
            editor: { dirty: false, freshness: 'current' },
            lock: {
              source: adding ? 'policy' : 'provider',
              state: adding ? 'not-required' : 'unlocked',
              freshness: 'current',
            },
          },
        ],
      },
    };
  }
  async function apply(input, beforeApproval = () => 'approve') {
    const child = spawn(process.execPath, [entry, '--apply'], {
      cwd: dir,
      windowsHide: true,
      stdio: 'pipe',
      timeout: 30000,
    });
    const lines = createInterface({ input: child.stdout });
    let errors = '';
    child.stderr.on('data', (s) => {
      errors += s;
    });
    const done = new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('close', resolve);
    });
    child.stdin.write(JSON.stringify(input) + '\n');
    const messages = [];
    try {
      for await (const line of lines) {
        const message = JSON.parse(line);
        messages.push(message);
        if (message.decision === 'preview') {
          assert.equal(message.executed, false);
          assert.equal(message.preview.operation, input.operation);
          assert.equal(message.preview.repository, repository);
          assert.deepEqual(
            message.preview.files.map((f) => f.path),
            input.paths,
          );
          const decision = beforeApproval(message);
          const evidence = { ...input.evidence, observedAt: new Date().toISOString() };
          child.stdin.end(JSON.stringify({ decision, id: message.id, evidence }) + '\n');
        }
      }
      assert.equal(await done, 0, errors);
      assert.equal(messages.length, 2, JSON.stringify(messages));
      return messages[1];
    } finally {
      if (child.exitCode === null) child.kill();
      await done;
    }
  }
  return { apply, request, unchanged, svn, target, url, locks: () => admin('lslocks', repository) };
}

test(
  'UE 5.9 SVN checkout and explicit lock acquire only the approved files and verify ownership',
  options,
  async (t) => {
    const f = fixture(t);
    for (const [name, operation] of [
      [door, 'checkout'],
      [key, 'lock'],
    ]) {
      let shown;
      const result = await f.apply(f.request(name, operation), ({ preview }) => {
        shown = preview;
        return 'approve';
      });
      assert.equal(shown.actor, 'artist');
      assert.equal(shown.actorSource, 'supplied-alias');
      assert.match(shown.effect, /working copy/i);
      assert.equal(result.decision, 'verified', result.reason);
      assert.equal(result.executed, true);
      assert.equal(result.state, 'locked-by-this-workspace');
      assert.equal(result.lockVerifiedBy, 'matching-lock-tokens');
      assert.ok(!Object.hasOwn(result, 'actor'));
      assert.ok(f.locks().includes('/' + name));
      assert.match(f.svn('status', '-u', f.target(name)), /^.{5}K/m);
    }
  },
);

test(
  'an intervening SVN lock or new unsaved edit refuses the write without stealing or retrying',
  options,
  async (t) => {
    const f = fixture(t);
    const input = f.request(door, 'checkout');
    const result = await f.apply(input, () => {
      f.svn('lock', '--username', 'other-artist', f.url + '/' + door);
      return 'approve';
    });
    assert.equal(result.decision, 'refused');
    assert.match(result.reason, /lock/i);
    assert.equal(result.executed, false);
    assert.match(f.locks(), /other-artist/);
    const second = f.request(key, 'lock');
    const dirty = await f.apply(second, () => {
      second.evidence.files[0].editor.dirty = true;
      return 'approve';
    });
    assert.equal(dirty.executed, false);
    assert.match(dirty.reason, /unsaved/i);
    assert.ok(!f.locks().includes(key));
  },
);

test(
  'SVN add leaves unrelated edits and pending files intact and does nothing by default or on cancellation',
  options,
  async (t) => {
    const f = fixture(t);
    const before = f.unchanged();
    const input = f.request(fresh, 'add');
    const status = () => f.svn('status', f.target(fresh));
    const original = status();
    assert.match(original, /^\?/);
    const plain = execFileSync(process.execPath, [entry], { input: JSON.stringify(input), encoding: 'utf8' });
    assert.equal(JSON.parse(plain).files[0].status, 'confirmed');
    assert.equal(status(), original);
    const cancelled = await f.apply(input, () => 'cancel');
    assert.equal(cancelled.decision, 'cancelled');
    assert.equal(cancelled.executed, false);
    assert.equal(status(), original);
    const result = await f.apply(input);
    assert.equal(result.decision, 'verified', result.reason);
    assert.equal(result.state, 'scheduled-for-add');
    assert.match(status(), /^A/);
    assert.deepEqual(f.unchanged(), before);
    assert.equal(f.locks().trim(), '');
  },
);
