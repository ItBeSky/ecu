import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const script = fileURLToPath(new URL('../scripts/version-control.mjs', import.meta.url));
const asset = 'Content/BP_Door.uasset';
const other = 'Content/BP_Key.uasset';

function fixture(t) {
  const root = makeTempDir('ecu preview ');
  t.after(() => removeDir(root));
  const project = makeUnrealProject(root, { name: 'Yard' });
  for (const name of [asset, other, '.git/index', '.lore/pending', 'Source/Unrelated.cpp']) {
    const target = path.join(root, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, 'existing ' + name);
  }
  const editorInstance = 'yard-editor';
  const now = Date.now();
  const row = (name) => ({
    path: name,
    provider: 'lore',
    root,
    connection: {
      via: 'unreal-mcp',
      instance: editorInstance,
      engineVersion: '5.9.0',
      authorized: true,
      restricted: false,
      freshness: 'current',
      checkoutSupported: true,
      query: { Enabled: 'Yes', Connected: 'Yes' },
      tools: {
        'SourceControl.SourceControlHelpers.CheckOut': 'Write',
        'SourceControl.SourceControlHelpers.SubmitChanges': 'Execute',
      },
    },
    state: {
      freshness: 'current',
      revisionId: 'r15',
      query: {
        filename: path.join(root, name),
        isValid: true,
        isUnknown: false,
        isSourceControlled: true,
        isCurrent: true,
        isModified: false,
        isAdded: false,
        isDeleted: false,
        isIgnored: false,
        isConflicted: false,
        isCheckedOut: false,
        isCheckedOutOther: false,
      },
    },
    editor: { freshness: 'current', dirty: false },
    lock: { source: 'provider', state: 'unlocked', freshness: 'current' },
  });
  const request = {
    project,
    editorInstance,
    paths: [asset],
    operation: 'CheckOut',
    confirmed: [{ provider: 'lore', path: '.', root: '.' }],
    evidence: {
      project,
      workspace: root,
      workspaceId: 'yard-main',
      actor: 'artist-a',
      editorProvider: 'lore',
      observedAt: new Date(now - 1000).toISOString(),
      files: [row(asset), row(other)],
    },
  };
  function snapshot() {
    return fs
      .readdirSync(root, { recursive: true })
      .sort()
      .map((name) => {
        const target = path.join(root, name);
        return [name, fs.statSync(target).isFile() ? fs.readFileSync(target) : null];
      });
  }
  function run(input, flag) {
    const before = snapshot();
    const result = spawnSync(process.execPath, [script, ...(flag ? [flag] : [])], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, PATH: '' },
      input: JSON.stringify(input),
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(snapshot(), before);
    const out = JSON.parse(result.stdout);
    if (flag) {
      assert.equal(out.readOnly, true);
      assert.equal(out.executed, false);
    }
    return out;
  }
  function refresh(preview) {
    const review = structuredClone(request);
    review.evidence.observedAt = new Date(now).toISOString();
    review.approval = { decision: 'approve', preview };
    return review;
  }
  return { request, run, refresh };
}

test('cancel stops at the displayed preview without touching packages, staging or pending work', (t) => {
  const { request, run } = fixture(t);
  const initial = run(request, '--preview');
  assert.equal(initial.decision, 'preview');
  const { preview } = initial;
  assert.equal(preview.project, request.project);
  assert.equal(preview.workspace, request.evidence.workspace);
  assert.equal(preview.provider, 'lore');
  assert.equal(preview.route, 'unreal-mcp');
  assert.equal(preview.operation, 'CheckOut');
  assert.deepEqual(
    preview.files.map((f) => f.path),
    [asset],
  );
  assert.match(preview.effect, /lock/i);
  assert.match(preview.recovery, /undo/i);
  assert.ok(!JSON.stringify(preview).includes(other));
  assert.equal(run({ approval: { decision: 'cancel', preview } }, '--approval').decision, 'cancelled');
  assert.equal(run(request, '--approval').decision, 'refused');
});

test('explicit approval matches only the displayed operation, workspace, route and exact files', (t) => {
  const { request, run, refresh } = fixture(t);
  request.paths.push(other);
  const { preview } = run(request, '--preview');
  const review = refresh(preview);
  assert.equal(run(review).decision, undefined);
  const approved = run(review, '--approval');
  assert.equal(approved.decision, 'approved');
  assert.deepEqual(approved.scope, preview);
  assert.deepEqual(
    approved.scope.files.map((f) => f.path),
    [asset, other],
  );
  assert.equal(approved.scope.files[0].revisionId, 'r15');
  for (const change of [
    { operation: 'SubmitChanges' },
    { paths: [other] },
    { approval: { decision: 'approve', preview: { ...preview, operation: 'Add' } } },
    { approval: { decision: 'approve', preview: { ...preview, effect: 'No side effects' } } },
    { approval: { decision: 'approve' } },
  ])
    assert.equal(run({ ...review, ...change }, '--approval').decision, 'refused');

  // The same review boundary applies to a separately selected external client.
  const file = request.evidence.files[0];
  request.paths = [asset];
  request.operation = 'lock';
  file.connection = {
    via: 'native',
    client: 'lore',
    operations: ['lock'],
    available: true,
    authorized: true,
    restricted: false,
    freshness: 'current',
  };
  const native = run(request, '--preview').preview;
  assert.equal(native.client, 'lore');
  assert.equal(run(refresh(native), '--approval').decision, 'approved');
  assert.equal(run(refresh(preview), '--approval').decision, 'refused');
});

test('fresh ownership, revision, dirty package or file scope changes invalidate approval', (t) => {
  const { request, run, refresh } = fixture(t);
  const { preview } = run(request, '--preview');
  const cases = [
    [
      /owner|lock/i,
      (_, row) => {
        row.lock = { ...row.lock, state: 'other', owner: 'artist-b' };
      },
    ],
    [
      /revision/i,
      (_, row) => {
        row.state.revisionId = 'r16';
      },
    ],
    [
      /unsaved|dirty/i,
      (_, row) => {
        row.editor.dirty = true;
      },
    ],
    [
      /scope|files/i,
      (r) => {
        r.externalPackages = { [asset]: [other] };
      },
    ],
    [
      /scope|coverage/i,
      (r) => {
        r.externalPackages = { [asset]: null };
      },
    ],
    [
      /actor|owner/i,
      (r) => {
        r.evidence.actor = 'artist-b';
      },
    ],
    [
      /workspace/i,
      (r) => {
        r.evidence.workspaceId = 'yard-release';
      },
    ],
    [
      /fresh|newer/i,
      (r) => {
        r.evidence.observedAt = request.evidence.observedAt;
      },
    ],
    [
      /revision/i,
      (_, row) => {
        delete row.state.revisionId;
      },
    ],
    [
      /stale|current/i,
      (_, row) => {
        row.state.freshness = 'stale';
      },
    ],
    [
      /restrict/i,
      (_, row) => {
        row.connection.restricted = true;
      },
    ],
  ];
  for (const [reason, mutate] of cases) {
    const review = refresh(preview);
    mutate(review, review.evidence.files[0]);
    const result = run(review, '--approval');
    assert.equal(result.decision, 'refused');
    assert.match(result.reason, reason);
    assert.equal(result.scope, undefined);
  }
});
