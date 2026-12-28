import assert from 'node:assert/strict';

const digest = /^[0-9a-f]{64}$/;

export function verifyConflict({ files, to }, conflict) {
  const occupant = conflict.before[to];
  assert.match(occupant, digest, 'conflict occupant');
  assert.deepEqual(conflict.before, { ...files, [to]: occupant }, 'conflict setup');
  assert.equal(conflict.status, 'blocked', 'conflict status');
  assert.deepEqual(conflict.writes, [], 'conflict writes');
  assert.deepEqual(conflict.dirty, [], 'conflict dirty packages');
  assert.deepEqual(conflict.after, conflict.before, 'conflict inventory');
}

function verifyBinding({ owner, key }, snapshot, action, stage) {
  const object = action + '.' + action.split('/').at(-1);
  assert.deepEqual(snapshot.asset, { object, type: 'InputAction' }, stage + ' asset');
  assert.deepEqual(
    snapshot.context,
    {
      package: owner,
      type: 'InputMappingContext',
      hardReferences: [action],
      mappings: [[object, key]],
    },
    stage + ' context',
  );
}

export function verifyApply({ files, from, to, owner }, apply) {
  assert.deepEqual(apply.before, files, 'apply preflight');
  assert.deepEqual(
    apply.writes,
    [
      { operation: 'rename', from, to },
      { operation: 'save', package: to },
      { operation: 'save', package: owner },
    ],
    'apply writes',
  );
  assert.match(apply.files[to], digest, 'saved destination');
  assert.match(apply.files[owner], digest, 'saved owner');
  assert.notEqual(apply.files[owner], files[owner], 'owner unchanged');
  const expected = { ...files, [to]: apply.files[to], [owner]: apply.files[owner] };
  delete expected[from];
  assert.deepEqual(apply.files, expected, 'apply inventory');
}

// The plan is supplied independently of the report. No filesystem or editor access.
export function verifyPreview(plan, preview) {
  const { from, to, files } = plan;
  const rename = { operation: 'rename', from, to };
  assert.deepEqual(preview.pending, [rename], 'preview target');
  assert.deepEqual(preview.files, files, 'preview inventory');
  assert.deepEqual(preview.writes, [], 'preview writes');
  assert.deepEqual(preview.dirty, [], 'preview dirty packages');
  verifyBinding(plan, preview, from, 'preview');
}

export function verifyBeforeRecovery(plan, { preview, conflict, steps }) {
  verifyPreview(plan, preview);
  verifyConflict(plan, conflict);

  assert.deepEqual(
    steps.map((step) => step.stage),
    ['apply', 'reload', 'repeat'],
    'stage order',
  );
  const [apply, reload, repeat] = steps;
  const sessions = [apply.session, reload.session];
  for (const id of sessions) assert.match(id, /\S/, 'session identifier');
  assert.equal(new Set(sessions).size, sessions.length, 'fresh session required');
  for (const step of steps) {
    assert.deepEqual(step.dirty, [], step.stage + ' dirty packages');
    if (step !== apply) assert.deepEqual(step.writes, [], step.stage + ' writes');
  }

  verifyApply(plan, apply);
  assert.deepEqual(reload.files, apply.files, 'reload inventory');
  assert.deepEqual(reload.oldPath, { status: 'absent' }, 'old path');
  verifyBinding(plan, reload, plan.to, 'reload');

  assert.deepEqual(repeat.request, preview.pending[0], 'repeat request');
  assert.deepEqual(repeat.pending, [], 'repeat pending');
  assert.deepEqual(repeat.files, apply.files, 'repeat inventory');
}

export function verifyAssetRename(plan, { preview, conflict, steps }) {
  const { from, files } = plan;
  const [apply, reload, repeat, restore] = steps;
  assert.equal(steps.length, 4, 'stage order');
  assert.equal(restore.stage, 'restore', 'stage order');
  verifyBeforeRecovery(plan, { preview, conflict, steps: steps.slice(0, 3) });
  assert.match(restore.session, /\S/, 'session identifier');
  assert(![apply.session, reload.session].includes(restore.session), 'fresh session required');
  assert.deepEqual(restore.dirty, [], 'restore dirty packages');
  assert.deepEqual(restore.writes, [], 'restore writes');
  assert.deepEqual(restore.before, repeat.files, 'restore input');
  assert.equal(restore.method, 'snapshot', 'restore method');
  assert.deepEqual(restore.files, files, 'restore inventory');
  assert.deepEqual(restore.destination, { status: 'absent' }, 'restore destination');
  verifyBinding(plan, restore, from, 'restore');
}
