// Compare a user's decision with current, supplied evidence. No execution or persisted approvals.
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { projectRecords } from './version-control-status.mjs';

class Refusal extends Error {}

function requireFact(ok, reason) {
  if (!ok) throw new Refusal(reason);
}

function alias(value) {
  return typeof value === 'string' && /^[\p{L}\p{N}._/@-]{1,160}$/u.test(value);
}

function observation(value) {
  const time = typeof value === 'string' ? Date.parse(value) : NaN;
  requireFact(
    Number.isFinite(time) && time <= Date.now() && new Date(time).toISOString() === value,
    'A fresh UTC observation time is required.',
  );
  return time;
}

function effect(operation, provider) {
  if (provider === 'svn' && ['CheckOut', 'checkout', 'lock'].includes(operation))
    return 'Request a lock for this working copy. The supplied alias does not prove lock ownership.';
  switch (operation) {
    case 'CheckOut':
    case 'checkout':
      if (provider === 'lore') return 'Check out and request a lock on the listed files.';
      return 'Open the listed files for editing. Exclusive locking depends on provider rules.';
    case 'lock':
      return provider === 'perforce'
        ? 'Lock the listed open files against competing submissions.'
        : 'Request a provider lock on the listed files.';
    case 'Add':
    case 'add':
      if (provider === 'lore') {
        requireFact(operation === 'add', 'Lore Add does not establish that files were added.');
        return 'Stage only the listed new files in Lore. No commit or push.';
      }
      return provider === 'git'
        ? 'Stage only the listed new files in Git.'
        : 'Mark the listed new files for addition.';
    default:
      throw new Refusal('Operation outside the supported file scope.');
  }
}

function identity(file, row, operation) {
  const { capabilities: caps, provider, root } = file;
  requireFact(caps.route, caps.reason);
  requireFact(caps.changes.includes(operation), 'Operation unavailable for this provider and route.');
  const route = caps.route;
  const binding =
    route === 'native'
      ? { client: caps.client }
      : { instance: row.connection.instance, engineVersion: row.connection.engineVersion };
  return { provider, root, route, ...binding };
}

function checkStatus(file, operation) {
  const { report, provider } = file;
  const adding = operation === 'Add' || operation === 'add';
  requireFact(report.freshness === 'current', 'File status must be current.');
  requireFact(report.conflict === 'none', 'File conflict or unknown conflict state.');
  requireFact(['clean', 'not-required'].includes(report.editor.state), 'Unsaved or unknown editor package state.');
  requireFact(
    report.local === (adding ? 'untracked' : 'clean'),
    'File status is incompatible with the operation.',
  );
  if (!adding && provider !== 'git')
    requireFact(report.revision === 'current', 'Provider revision is not current.');
  if (provider !== 'git') {
    const required = operation === 'lock' && provider === 'perforce' ? 'self' : 'none';
    requireFact(report.checkout === required, 'Checkout ownership is incompatible or unknown.');
  }
  const lock = report.lock;
  const requiredLock = operation === 'lock' || (!adding && ['lore', 'svn'].includes(provider));
  const unlocked = lock.state === 'unlocked' && lock.source === (provider === 'git' ? 'git-lfs' : 'provider');
  requireFact(
    unlocked || (!requiredLock && lock.state === 'not-required'),
    'Lock ownership is incompatible or unknown.',
  );
}

// Only existing, explicit files. Never treat a directory, wildcard or unverified map as a file list.
function target(file, row, dir, input) {
  const name = file.path;
  const full = path.resolve(dir, name);
  requireFact(
    !/[\\*?[\]#@%]/.test(name) && path.relative(dir, full).split(path.sep).join('/') === name,
    'File scope requires canonical project-relative paths.',
  );
  requireFact(
    fs.lstatSync(full, { throwIfNoEntry: false })?.isFile(),
    'File scope requires existing regular files.',
  );
  if (input.paths.includes(name) && (/\.umap$/i.test(name) || Object.hasOwn(input.externalPackages ?? {}, name))) {
    requireFact(Array.isArray(input.externalPackages?.[name]), 'External package coverage is unknown.');
  }
  checkStatus(file, input.operation);
  const revisionId = row.state?.revisionId;
  requireFact(alias(revisionId), 'A current revision ID is required for every file.');
  const { local, editor, checkout, lock, revision } = file.report;
  return {
    path: name,
    revisionId,
    revision: revision ?? 'not-required',
    local,
    editor: editor.state,
    checkout,
    lock: lock.state,
    lockSource: lock.source,
  };
}

function buildPreview(result, input) {
  const { project, workspace, files } = result;
  const { evidence, operation } = input;
  const { observedAt, actor, workspaceId } = evidence ?? {};
  observation(observedAt);
  requireFact(alias(actor) && alias(workspaceId), 'Missing actor or workspace identity.');
  requireFact(
    !input.declined && new Set(input.paths).size === input.paths.length,
    'Declined or duplicate file scope.',
  );
  const records = projectRecords(project, evidence, workspace);
  const dir = path.dirname(project);
  const scope = identity(files[0], records.get(files[0].path), operation);
  const expected = effect(operation, scope.provider);
  const targets = files.map((file) => {
    const row = records.get(file.path);
    requireFact(isDeepStrictEqual(identity(file, row, operation), scope), 'Mixed provider, workspace or route.');
    return target(file, row, dir, input);
  });
  return {
    project,
    workspace,
    workspaceId,
    actor,
    ...(scope.provider === 'svn' ? { actorSource: 'supplied-alias' } : {}),
    ...scope,
    operation,
    observedAt,
    files: targets,
    effect: expected,
    recovery:
      'Unreal Undo cannot reverse provider changes. Verify the outcome before any separate recovery action.',
  };
}

function compare(reviewed, current) {
  requireFact(
    observation(current.observedAt) > observation(reviewed.observedAt),
    'Approval requires a newer, independently refreshed observation.',
  );
  requireFact(current.actor === reviewed.actor, 'Actor changed.');
  requireFact(current.workspaceId === reviewed.workspaceId, 'Provider workspace changed.');
  requireFact(
    Array.isArray(reviewed.files) &&
      isDeepStrictEqual(
        current.files.map((f) => f.path),
        reviewed.files.map((f) => f?.path),
      ),
    'File scope changed.',
  );
  requireFact(
    current.files.every((f, i) => f.revisionId === reviewed.files[i].revisionId),
    'File revision changed.',
  );
  // Never accept a partial comparison. Only the observation time is expected to advance.
  requireFact(
    isDeepStrictEqual({ ...current, observedAt: reviewed.observedAt }, reviewed),
    'The operation, workspace, connection, ownership or displayed preview changed.',
  );
}

export function reviewRequest(input, deciding, resolve) {
  const base = { readOnly: true, executed: false };
  const approval = input?.approval;
  if (deciding && approval?.decision === 'cancel') return { ...base, decision: 'cancelled' };
  try {
    if (deciding) {
      requireFact(
        approval?.decision === 'approve' && approval.preview && Object.keys(approval).length === 2,
        'Explicit approval of the complete displayed preview is required.',
      );
    }
    const preview = buildPreview(resolve(), input);
    if (!deciding) return { ...base, decision: 'preview', preview };
    compare(approval.preview, preview);
    return { ...base, decision: 'approved', scope: approval.preview, recheckedAt: preview.observedAt };
  } catch (error) {
    const reason = error instanceof Refusal ? error.message : 'Could not verify the project and file scope.';
    return { ...base, decision: 'refused', reason };
  }
}
