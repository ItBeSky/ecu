import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import dgram from 'node:dgram';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import { setTimeout as delay } from 'node:timers/promises';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';
import { checkLoreMounts } from '../scripts/lib/version-control-lore.mjs';

const entry = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const bin = process.env.ECU_LORE_BIN;
const options = {
  skip: process.platform !== 'win32' || (!bin && 'Set ECU_LORE_BIN to the trusted Lore CLI and server directory.'),
  timeout: 90000,
};
const exe = (name) => path.join(bin, name + (process.platform === 'win32' ? '.exe' : ''));
const door = 'Content/BP_Door.uasset';
const key = 'Content/BP_Key.uasset';
const fresh = 'Source/New.cpp';
let server, dir, env, port;

// Lore uses the same number for gRPC (TCP) and QUIC (UDP). Windows can
// reserve one protocol independently. Keep both open while allocating HTTP.
async function localPorts() {
  const host = '127.0.0.1';
  for (let attempt = 0; attempt < 8; attempt++) {
    const tcp = net.createServer();
    const udp = dgram.createSocket('udp4');
    const http = net.createServer();
    const sockets = [];
    try {
      tcp.listen(0, host);
      await once(tcp, 'listening');
      sockets.push(tcp);
      const value = tcp.address().port;
      udp.bind(value, host);
      await once(udp, 'listening');
      sockets.push(udp);
      http.listen(0, host);
      await once(http, 'listening');
      sockets.push(http);
      return [value, http.address().port];
    } catch (error) {
      if (!['EACCES', 'EADDRINUSE'].includes(error.code)) throw error;
    } finally {
      await Promise.all(sockets.map((s) => new Promise((resolve) => s.close(resolve))));
    }
  }
  throw Error('No loopback port available for both TCP and UDP.');
}

before(async () => {
  if (options.skip) return;
  assert.ok(path.isAbsolute(bin));
  dir = makeTempDir('ecu lore ');
  env = { ...process.env };
  for (const name of Object.keys(env)) if (/^LORE_/i.test(name)) delete env[name];
  Object.assign(env, { TEMP: dir, TMP: dir, TMPDIR: dir, LOCALAPPDATA: dir });
  fs.mkdirSync(path.join(dir, 'Epic Games', 'lore', 'config'), { recursive: true });
  const ports = await localPorts();
  port = ports[0];
  const config = [
    '[server]',
    'trust_unsigned_identity = true',
    '[server.quic]',
    'enabled = true',
    'host = "127.0.0.1"',
    'port = ' + port,
    '[server.grpc]',
    'host = "127.0.0.1"',
    'port = ' + port,
    '[server.http]',
    'host = "127.0.0.1"',
    'port = ' + ports[1],
    'health_only = true',
    '[server.grpc_public_services.admin_service]',
    'enabled = false',
  ];
  fs.writeFileSync(path.join(dir, 'local.toml'), config.join('\n'));
  server = spawn(exe('loreserver'), ['--config', dir], {
    env,
    cwd: dir,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let error = '';
  server.stdout.on('data', (chunk) => {
    error = (error + chunk).slice(-1250);
  });
  server.stderr.on('data', (chunk) => {
    error = (error + chunk).slice(-900);
  });
  await once(server, 'spawn');
  for (let i = 0; i < 75; i++) {
    if (server.exitCode !== null) throw Error('Test server exited (' + server.exitCode + '): ' + error);
    const response = await fetch('http://127.0.0.1:' + ports[1] + '/health_check', {
      signal: AbortSignal.timeout(700),
    }).catch(() => null);
    if (response?.ok) return;
    await delay(100);
  }
  throw Error('Local Lore test server not ready. ' + error);
});
after(async () => {
  if (server?.pid && server.exitCode === null) {
    const done = once(server, 'close');
    server.kill();
    await done;
  }
  if (dir) removeDir(dir);
});

function fixture(name) {
  const root = path.join(dir, name);
  const project = makeUnrealProject(root, { name: 'Yard' });
  const target = (rel) => path.join(root, rel);
  const repository = 'lore://127.0.0.1:' + port + '/' + name;
  function command(...args) {
    return spawnSync(exe('lore'), ['--non-interactive', '--no-pager', ...args], {
      encoding: 'utf8',
      env,
      cwd: root,
      windowsHide: true,
      timeout: 12000,
    });
  }
  function lore(...args) {
    const r = command(...args);
    assert.equal(r.status, 0, args[0] + ': ' + r.stderr.slice(-550));
    return r.stdout.trim();
  }
  function seed(file, contents) {
    fs.mkdirSync(path.dirname(target(file)), { recursive: true });
    fs.writeFileSync(target(file), contents);
  }
  lore('--identity', 'alice', 'repository', 'create', repository);
  for (const file of [door, key, 'Source/Keep.cpp', 'Source/Pending.cpp']) seed(file, 'original ' + file);
  lore('stage', '--scan', '.');
  lore('commit', 'Disposable Unreal project');
  lore('push');
  seed('Source/Keep.cpp', 'local change');
  seed('Source/Pending.cpp', 'staged change');
  lore('stage', 'Source/Pending.cpp');
  seed(fresh, 'new code');
  function request(file, operation) {
    const adding = operation === 'add';
    return {
      project,
      paths: [file],
      operation,
      confirmed: [{ path: '.', root: '.', provider: 'lore' }],
      evidence: {
        project,
        workspace: root,
        repository,
        actor: 'alice',
        workspaceId: 'main',
        observedAt: new Date(Date.now() - 1000).toISOString(),
        files: [
          {
            path: file,
            root,
            provider: 'lore',
            connection: {
              via: 'native',
              client: 'lore',
              operations: [operation],
              freshness: 'current',
              available: true,
              restricted: false,
              authorized: true,
            },
            state: {
              freshness: 'current',
              revisionId: '1',
              query: {
                filename: target(file),
                isValid: true,
                isUnknown: false,
                isSourceControlled: !adding,
                isCurrent: true,
                isConflicted: false,
                isCheckedOut: false,
                isCheckedOutOther: false,
                isAdded: false,
                isDeleted: false,
                isIgnored: false,
                isModified: false,
              },
            },
            editor: { freshness: 'current', dirty: false },
            lock: { freshness: 'current', source: 'provider', state: 'unlocked' },
          },
        ],
      },
    };
  }
  async function apply(input, decide = () => 'approve') {
    const child = spawn(process.execPath, [entry, '--apply'], {
      cwd: dir,
      env,
      windowsHide: true,
      timeout: 45000,
    });
    const done = once(child, 'close');
    const lines = createInterface({ input: child.stdout });
    const messages = [];
    let error = '';
    child.stderr.on('data', (s) => {
      error += s;
    });
    child.stdin.write(JSON.stringify(input) + '\n');
    try {
      for await (const line of lines) {
        const message = JSON.parse(line);
        messages.push(message);
        if (message.decision !== 'preview') continue;
        assert.equal(message.executed, false);
        assert.equal(message.preview.operation, input.operation);
        assert.equal(message.preview.repository, repository);
        assert.deepEqual(
          message.preview.files.map((f) => f.path),
          input.paths,
        );
        const decision = decide(message.preview);
        const evidence = { ...input.evidence, observedAt: new Date().toISOString() };
        child.stdin.end(JSON.stringify({ decision, id: message.id, evidence }) + '\n');
      }
      assert.equal((await done)[0], 0, error);
      if (messages.length === 1 && messages[0].decision === 'refused') return messages[0];
      assert.equal(messages.length, 2, JSON.stringify(messages));
      return messages[1];
    } finally {
      if (child.exitCode === null) child.kill();
      await done;
    }
  }
  return { root, target, request, apply, lore };
}

test('Lore checkout and lock verify the approved paths and current owner', options, async () => {
  const f = fixture('Checkout');
  for (const [name, operation] of [
    [door, 'checkout'],
    [key, 'lock'],
  ]) {
    const result = await f.apply(f.request(name, operation));
    assert.equal(result.decision, 'verified', result.reason);
    assert.equal(result.executed, true);
    assert.equal(result.path, name);
    assert.equal(result.operation, operation);
    assert.ok(f.lore('lock', 'status', name).includes(name + ' by alice on '));
  }
});

test('Lore refuses a competing owner or newer unsaved package without taking a lock', options, async () => {
  const f = fixture('Refusal');
  const result = await f.apply(f.request(door, 'checkout'), () => {
    f.lore('--identity', 'bob', 'lock', 'acquire', door);
    return 'approve';
  });
  assert.equal(result.executed, false);
  assert.equal(result.decision, 'refused');
  assert.match(result.reason, /lock/i);
  assert.match(f.lore('lock', 'status', door), /bob/);
  const input = f.request(key, 'lock');
  const dirty = await f.apply(input, () => {
    input.evidence.files[0].editor.dirty = true;
    return 'approve';
  });
  assert.equal(dirty.executed, false);
  assert.equal(dirty.decision, 'refused');
  assert.match(dirty.reason, /unsaved/i);
  assert.doesNotMatch(f.lore('lock', 'status', key), /alice/);
});

test('Lore rejects incomplete mount evidence and matches whole folders on Windows', () => {
  const links = 'No links found in this repository';
  const layers = 'No layers';
  for (const [a, b] of [
    [links, ''],
    ['unknown', layers],
    ['Link ' + 'a'.repeat(32), layers],
    [links, 'Repository Revision Paths'],
  ]) {
    assert.throws(() => checkLoreMounts(door, a, b), /mount/i);
  }
  const active = 'Repository Revision Paths\n' + 'a'.repeat(32) + ' ' + 'b'.repeat(64) + ' / -> Plugins/Tools';
  assert.throws(() => checkLoreMounts('plugins/tools/New.cpp', links, active), /mount/i);
  checkLoreMounts('Plugins/ToolsExtra/New.cpp', links, active);
});

test('Lore refuses plugin paths owned by a Link or Layer before preview', options, async () => {
  const f = fixture('MountHost');
  for (const kind of ['link', 'layer']) {
    const repo = 'Dependency' + kind;
    const mount = 'Plugins/' + repo;
    fixture(repo);
    f.lore(kind, 'add', mount, repo, '/');
    const file = mount + '/' + door;
    assert.ok(fs.existsSync(f.target(file)));
    const before = f.lore('status');
    const result = await f.apply(f.request(file, 'checkout'), () => 'cancel');
    assert.equal(result.decision, 'refused', kind);
    assert.match(result.reason, /mount/i);
    assert.equal(result.executed, false);
    assert.equal(f.lore('status'), before);
  }
  const unrelated = await f.apply(f.request(door, 'checkout'), () => 'cancel');
  assert.equal(unrelated.decision, 'cancelled', unrelated.reason);
});

test('Lore add stages only the new source file and preserves existing edits and staging', options, async () => {
  const f = fixture('Addition');
  const before = f.lore('status');
  const input = f.request(fresh, 'add');
  const plain = spawnSync(process.execPath, [entry], {
    cwd: dir,
    env,
    encoding: 'utf8',
    input: JSON.stringify(input),
  });
  assert.equal(plain.status, 0, plain.stderr);
  const selection = JSON.parse(plain.stdout);
  assert.equal(selection.files[0].provider, 'lore');
  assert.ok(!Object.hasOwn(selection, 'decision') && !Object.hasOwn(selection, 'executed'));
  assert.equal(f.lore('status'), before);
  const cancelled = await f.apply(input, () => 'cancel');
  assert.equal(cancelled.decision, 'cancelled');
  assert.equal(f.lore('status'), before);
  const result = await f.apply(input);
  assert.equal(result.decision, 'verified', result.reason);
  assert.equal(result.executed, true);
  assert.equal(result.state, 'staged-for-add');
  const staged = (status) =>
    status
      .split('Changes staged for commit:')[1]
      .trim()
      .split(/\r?\n/)
      .map((line) => line.trim())
      .sort();
  assert.deepEqual(staged(before), ['M Source/Pending.cpp']);
  assert.deepEqual(staged(f.lore('status')), ['A Source/New.cpp', 'M Source/Pending.cpp']);
  assert.equal(fs.readFileSync(f.target('Source/Keep.cpp'), 'utf8'), 'local change');
  assert.equal(fs.readFileSync(f.target('Source/Pending.cpp'), 'utf8'), 'staged change');
});
