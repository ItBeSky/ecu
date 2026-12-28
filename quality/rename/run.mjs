import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan } from '../../tests/fixtures/asset-rename.mjs';
import {
  verifyPreview,
  verifyConflict,
  verifyApply,
  verifyBeforeRecovery,
  verifyAssetRename,
} from '../asset-rename.mjs';
import { checkEngine, content, digest, hash, inventory, put, visit } from './project.mjs';

const here = fileURLToPath(import.meta.url);
const source = (file) => hash(new URL(file, import.meta.url));
const usage = 'Usage: --live-preview ENGINE or --live-apply ENGINE RUN_ID APPROVED_SHA256';
const scope = { conflictSetup: plan.to, renameSaves: [plan.to, plan.owner], recovery: 'snapshot' };

function setup(ctx, stage, prior, files, extra) {
  const data = visit(ctx, stage, prior, files);
  assert.deepEqual(data.writes, [{ operation: 'save', package: extra }], 'Unexpected setup writes');
  assert.match(data.files[extra], /^[a-f0-9]{64}$/);
  assert.deepEqual(data.files, { ...files, [extra]: data.files[extra] }, 'Unexpected setup changes');
  return data.files;
}

function prepare(ctx, identity) {
  const files = setup(ctx, 'seed', null, ctx.templates, plan.sibling);
  const preview = visit(ctx, 'preview', 'seed', files);
  verifyPreview({ ...plan, files }, preview);
  const file = path.join(ctx.root, 'approval.json');
  const approval = put(file, { identity, preview, scope, evidence: ctx.evidence });
  return { id: identity.id, preview, scope, approval };
}

function apply(ctx, preview) {
  const { files } = preview;
  const approved = { ...plan, files };
  const snapshot = () => assert.deepEqual(inventory(content(ctx.root, 'preview')), files, 'Snapshot drift');
  snapshot();
  const occupied = setup(ctx, 'occupy', 'preview', files, plan.to);
  const blocked = visit(ctx, 'conflict', 'occupy', occupied);
  const conflict = { ...blocked, before: occupied, after: blocked.files };
  verifyConflict(approved, conflict);

  snapshot();
  const change = visit(ctx, 'apply', 'preview', files);
  verifyApply(approved, change);
  const { repeat, ...reload } = visit(ctx, 'reload', 'apply', change.files);
  const report = { preview, conflict, steps: [change, reload, repeat] };
  verifyBeforeRecovery(approved, report);
  snapshot();
  const restored = visit(ctx, 'restore', 'reload', repeat.files, files);
  report.steps.push({ ...restored, before: repeat.files, method: 'snapshot' });
  verifyAssetRename(approved, report);
  return report;
}

function readGate(root, approval, identity, templates) {
  const bytes = fs.readFileSync(path.join(root, 'approval.json'));
  assert.equal(digest(bytes), approval, 'Approval digest mismatch');
  const gate = JSON.parse(bytes);
  assert.deepEqual(gate.scope, scope, 'Change scope differs from approval');
  assert.deepEqual(gate.identity, identity, 'Run, engine or runner differs from approval');
  const sibling = gate.preview.files[plan.sibling];
  assert.match(sibling, /^[a-f0-9]{64}$/);
  verifyPreview({ ...plan, files: { ...templates, [plan.sibling]: sibling } }, gate.preview);
  return gate;
}

// Tests supply a temporary template set and an isolated editor double. No process runs on import.
export function runRename(args, { temp, launch, templates }) {
  const [mode, enginePath, runId, approval] = args;
  const preview = mode === '--live-preview';
  assert(preview ? args.length === 2 : mode === '--live-apply' && args.length === 4, usage);
  if (!preview) {
    assert.match(runId, /^ecu-v6-[a-zA-Z0-9]{6}$/, 'Invalid run ID');
    assert.match(approval, /^[a-f0-9]{64}$/, 'Invalid approval');
  }
  const engine = checkEngine(enginePath, templates);
  const base = fs.realpathSync(temp);
  const root = preview ? fs.mkdtempSync(path.join(base, 'ecu-v6-')) : path.join(base, runId);
  assert(fs.lstatSync(root).isDirectory() && fs.realpathSync(root) === root, 'Unsafe run directory');
  const identity = {
    id: path.basename(root),
    editor: engine.editor,
    build: engine.build,
    platform: process.platform,
    runner: hash(here),
    project: source('./project.mjs'),
    worker: source('./commandlet.py'),
    verifier: source('../asset-rename.mjs'),
    fixture: source('../../tests/fixtures/asset-rename.mjs'),
    offline: launch !== spawnSync,
  };
  const gate = preview ? null : readGate(root, approval, identity, templates);
  if (!identity.offline) console.error('V6 evidence directory', root);
  const ctx = { root, engine, launch, templates, worker: identity.worker, evidence: gate?.evidence ?? [] };
  if (!preview) put(path.join(root, 'attempt.json'), { approval });
  try {
    if (preview) return prepare(ctx, identity);
    const report = apply(ctx, gate.preview);
    checkEngine(enginePath, templates);
    const result = { ...report, identity, approval, evidence: ctx.evidence, passed: true };
    put(path.join(root, 'report.json'), result);
    return result;
  } catch (error) {
    put(path.join(root, 'report.json'), {
      identity,
      approval,
      evidence: ctx.evidence,
      passed: false,
      error: error.message,
    });
    throw error;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === here) {
  const templates = { ...plan.files };
  delete templates[plan.sibling];
  const result = runRename(process.argv.slice(2), { temp: os.tmpdir(), launch: spawnSync, templates });
  console.log(JSON.stringify(result, null, 2));
}
