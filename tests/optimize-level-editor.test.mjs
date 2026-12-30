import test from 'node:test';
import assert from 'node:assert/strict';
import { createEditorSession } from '../scripts/lib/optimize-level/editor-session.mjs';

// Synthetic native replies. These tests never open an editor or use a saved project.
const id = (digit) => String(digit).repeat(32);
const reference = id(3);
const applyId = id(4);
const transaction = id(5);
const undoId = id(6);
const previous = id(7);
const distance = 1800;
const operations = [
  ['SM19', 'bReceivesDecals', {}, { on: false }],
  ['SM09', 'bCastShadowAsTwoSided', {}, { on: false, twoSided: false }],
  ['SM17', 'CastShadow', { decorative: true }, { on: false, castShadow: false }],
  ['L01', 'MaxDrawDistance', { maxDrawDistance: distance }, { maxDrawDistance: distance }],
  ['L03', 'CastShadows', {}, { castShadows: false }],
];

function replies([check, property, intent, changes]) {
  const world = '/Game/Maps/Yard.Yard';
  const level = world + ':PersistentLevel';
  const actor = level + '.Example';
  const component = actor + '.Target';
  const mesh = {
    mesh: '/Game/Props/Crate.Crate',
    assetDirty: false,
    on: true,
    castShadow: true,
    dynamic: true,
    closed: true,
    twoSided: true,
    hiddenShadow: false,
    staticShadow: false,
    baked: false,
  };
  const light = {
    lightGuid: id(0),
    originalLightGuid: id(0),
    mobility: 'Movable',
    bVisible: true,
    bAffectsWorld: true,
    intensity: 60,
    radius: 500,
    scale: 1,
    legacyFade: false,
    castShadows: true,
    dynamicShadows: true,
    staticShadows: true,
    volumetricShadow: false,
    deepShadow: false,
    rayMode: 1,
    maxDrawDistance: 0,
    maxDistanceFadeRange: 100,
  };
  const before = {
    session: id(1),
    pid: 123,
    project: 'Yard',
    world,
    level,
    actor,
    actorGuid: id(2),
    component,
    package: '/Game/Maps/Yard',
    selected: true,
    dirty: false,
    check,
    property,
    ...(check.startsWith('SM') ? mesh : light),
  };
  const after = { ...before, ...changes, dirty: true };
  return {
    preview: { ...before, status: 'preview', reference, proposed: intent.maxDrawDistance ?? false },
    properties: check.startsWith('SM')
      ? {
          mobility: 'Movable',
          staticMesh: { refPath: mesh.mesh },
          bCastShadowAsTwoSided: true,
          castShadow: true,
          bReceivesDecals: true,
        }
      : light,
    apply: { ...before, status: 'pending', requestId: applyId },
    applied: { ...after, status: 'applied', requestId: applyId, transaction, top: transaction },
    undo: { ...after, status: 'pending', requestId: undoId },
    restored: { ...before, status: 'restored', requestId: undoId, transaction, top: previous },
  };
}

function replay(operation = operations.find(([id]) => id === 'L03')) {
  const data = replies(operation);
  const calls = [];
  const host = createEditorSession(async (method, args) => {
    calls.push([method, args]);
    const result = {
      PreviewSelected: data.preview,
      PreviewLightDistance: data.preview,
      GetProperties: data.properties,
      ApplyChange: data.apply,
      UndoChange: data.undo,
      InspectChange: args.requestId === applyId ? data.applied : data.restored,
    };
    assert.ok(Object.hasOwn(result, method), method);
    return structuredClone(result[method]);
  });
  return { host, data, calls };
}

async function expectNoWrites({ host, calls }) {
  const count = calls.length;
  assert.equal((await host.apply(reference)).status, 'refused');
  assert.equal((await host.undo(transaction)).status, 'refused');
  assert.equal(calls.length, count);
}

for (const operation of operations) {
  const [check, property, intent] = operation;
  test(check + ' requires a fresh preview, separate Apply and Undo, and matching confirmations', async () => {
    const session = replay(operation);
    const { host, data, calls } = session;
    await expectNoWrites(session);
    const view = await host.preview(check, intent);
    assert.equal(view.status, 'preview', view.reason);
    assert.equal(view.property, property);
    assert.equal(view.proposed, intent.maxDrawDistance ?? false);
    assert.equal(view.reference, reference);
    assert.deepEqual(
      calls[0],
      check === 'L01' ? ['PreviewLightDistance', { distance }] : ['PreviewSelected', { checkId: check }],
    );
    assert.equal(calls[1][0], 'GetProperties');
    assert.equal(calls[1][1].instance.refPath, view.component);
    assert.equal((await host.apply(previous)).status, 'refused');
    assert.equal(calls.length, 2);
    assert.deepEqual(await host.apply(view.reference), data.apply);
    assert.equal((await host.result(undoId)).status, 'refused');
    await expectNoWrites(session);
    const applied = await host.result(applyId);
    assert.deepEqual(applied, data.applied);
    assert.equal((await host.undo(previous)).status, 'refused');
    assert.equal(calls.length, 4);
    assert.deepEqual(await host.undo(applied.transaction), data.undo);
    assert.deepEqual(await host.result(undoId), data.restored);
    await expectNoWrites(session);
    assert.deepEqual(calls.slice(2), [
      ['ApplyChange', { reference }],
      ['InspectChange', { requestId: applyId }],
      ['UndoChange', { transaction }],
      ['InspectChange', { requestId: undoId }],
    ]);
  });
}

test('Missing tools, unsupported checks, missing intent and stale references cannot dispatch changes', async () => {
  const missing = createEditorSession(null);
  assert.equal((await missing.preview('L03')).status, 'unavailable');
  await expectNoWrites({ host: missing, calls: [] });
  const fresh = replay();
  for (const [check, intent] of [
    ['F05'],
    ['SM17'],
    ['L01'],
    ['L01', { maxDrawDistance: 0 }],
    ['L03', { maxDrawDistance: distance }],
  ]) {
    assert.equal((await fresh.host.preview(check, intent)).status, 'unavailable');
  }
  assert.equal(fresh.calls.length, 0);
  const original = replay();
  assert.equal((await original.host.preview('L03')).reference, reference);
  await expectNoWrites(fresh);
  delete original.data.preview.rayMode;
  assert.equal((await original.host.preview('L03')).status, 'unavailable');
  await expectNoWrites(original);
});

test('A lost Apply reply or mismatched receipt stops the session without retry', async () => {
  for (const change of [
    null,
    { session: id(8) },
    { requestId: undoId },
    { component: '/Game/Other' },
    { transaction: previous },
    { castShadows: true },
    { dirty: false },
  ]) {
    const session = replay();
    const { host, data, calls } = session;
    assert.equal((await host.preview('L03')).reference, reference);
    if (change === null) {
      data.apply = undefined;
      await assert.rejects(host.apply(reference), /Unknown request outcome/);
    } else {
      Object.assign(data.applied, change);
      assert.equal((await host.apply(reference)).status, 'pending');
      await assert.rejects(host.result(applyId), /Confirmation identity changed|Unverified change/);
    }
    await expectNoWrites(session);
    assert.equal((await host.preview('L03')).status, 'unavailable');
    assert.equal(calls.length, change === null ? 3 : 4);
  }
});

test('Undo respects a newer edit and rejects a different restored transaction', async () => {
  for (const refused of [true, false]) {
    const session = replay();
    const { host, data, calls } = session;
    assert.equal((await host.preview('L03')).reference, reference);
    assert.equal((await host.apply(reference)).status, 'pending');
    assert.equal((await host.result(applyId)).transaction, transaction);
    if (refused) {
      data.undo = { status: 'refused', reason: 'Newer edit' };
      assert.deepEqual(await host.undo(transaction), data.undo);
    } else {
      data.restored.transaction = previous;
      assert.equal((await host.undo(transaction)).status, 'pending');
      await assert.rejects(host.result(undoId), /Unverified change/);
    }
    await expectNoWrites(session);
    assert.equal(calls.length, refused ? 5 : 6);
  }
});
