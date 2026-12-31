// Compare an agreed source-plugin dependency with the selected host and a
// supplied checkout observation. Never fetch, switch revisions or write a plan.
import fs from 'node:fs';
import path from 'node:path';
import { readEngineAssociation, readJsonFile } from './uproject.mjs';
import { matchesFile } from './version-control-status.mjs';

const base = { readOnly: true, executed: false, currentRevision: null, steps: [] };
const block = (reason, state = base) => ({ ...state, decision: 'blocked', reason });
const same = (actual, expected) =>
  typeof actual === 'string' && path.isAbsolute(actual) && !path.relative(expected, actual);
const commit = (id) => typeof id === 'string' && /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(id) && !/^0+$/.test(id);

function repositoryId(value) {
  return typeof value === 'string' && /^[\w-]+(?:\/[\w-][\w.-]*)+$/.test(value);
}

// Only portable, non-secret fields from the existing milestone handoff.
function record(value, project) {
  const { host, engine, plugin, provider, repository, usage, revisionId, versionName, content, requiresBuild } =
    value ?? {};
  if (
    host !== path.basename(project) ||
    engine !== '5.9' ||
    !/^5\.9(?:\.\d+)?$/.test(readEngineAssociation(project))
  )
    return null;
  if (typeof plugin !== 'string' || !/^Plugins\/(?:[A-Za-z0-9_-]+\/)+[A-Za-z0-9_]+\.uplugin$/.test(plugin))
    return null;
  if (provider !== 'git' || !['development', 'pinned'].includes(usage) || !commit(revisionId)) return null;
  if (!repositoryId(repository)) return null;
  if (
    typeof versionName !== 'string' ||
    !/^[\w.+-]{1,80}$/.test(versionName) ||
    typeof content !== 'boolean' ||
    typeof requiresBuild !== 'boolean'
  )
    return null;
  return {
    host,
    engine,
    plugin,
    provider,
    repository,
    usage,
    revisionId: revisionId.toLowerCase(),
    versionName,
    content,
    requiresBuild,
  };
}

function restore(state, reason) {
  const { plugin, repository, revisionId, versionName, engine, content, requiresBuild } = state.dependency;
  const destination = path.posix.dirname(plugin);
  const steps = [
    'After separate approval, obtain ' + repository + ' at commit ' + revisionId + ' in an empty checkout.',
    'Verify the commit, UE ' +
      engine +
      ' compatibility, descriptor ' +
      plugin +
      ' and version ' +
      versionName +
      '.',
  ];
  if (content) steps.push('Verify the plugin content is present.');
  if (requiresBuild) steps.push('Build and verify the native plugin for the target host before use.');
  steps.push(
    'Confirm the destination ' + destination + ' is free before installation. Preserve any existing checkout.',
  );
  return { ...state, decision: 'restore-plan', reason, steps };
}

function current(evidence, ctx, file) {
  return (
    evidence?.complete === true &&
    evidence.freshness === 'current' &&
    !evidence.error &&
    same(evidence.project, ctx.project) &&
    same(evidence.workspace, ctx.workspace) &&
    matchesFile(file, evidence) &&
    commit(evidence.revisionId) &&
    Array.isArray(evidence.changes)
  );
}

// A missing checkout has no Git marker. Require the previously agreed exact
// child mapping and parent exclusion. Never assign its files to the parent.
function missingBoundary(ctx, root, select) {
  const covering = ctx.confirmed.filter((scope) => root === scope.base || root.startsWith(scope.base + path.sep));
  const child = covering.find((scope) => same(scope.base, root));
  const parent = covering.find((scope) => scope.boundaries.some((folder) => same(folder, root)));
  if (covering.length !== 2 || child?.provider !== 'git' || !same(child.root, root) || !parent) return false;
  const container = path.relative(ctx.dir, path.dirname(root)).split(path.sep).join('/');
  const [owner] = select([container]).files;
  return matchesFile(owner, parent);
}

function matchesDescriptor(expected, root, descriptor) {
  const info = fs.lstatSync(descriptor);
  if (!info.isFile() || info.nlink !== 1 || info.size > 1024 * 1024) return false;
  const plugin = readJsonFile(descriptor);
  const directory = (name) => fs.lstatSync(path.join(root, name), { throwIfNoEntry: false })?.isDirectory();
  const native = Array.isArray(plugin.Modules) && plugin.Modules.length > 0;
  return (
    plugin.VersionName === expected.versionName &&
    (plugin.CanContainContent ?? false) === expected.content &&
    (!expected.content || directory('Content')) &&
    native === expected.requiresBuild &&
    (!native || directory('Source'))
  );
}

function inspectExisting(ctx, select, evidence, state, root, descriptor) {
  const expected = state.dependency;
  const [file] = select([expected.plugin]).files;
  if (file.provider !== 'git' || !same(file.root, root) || !current(evidence, ctx, file))
    return block('Confirm plugin ownership, revision and complete current worktree state.', state);
  const observed = { ...state, currentRevision: evidence.revisionId.toLowerCase() };
  if (evidence.changes.length)
    return block('Preserve local work. A revision cannot restore uncommitted or unsaved changes.', observed);
  if (evidence.repository !== expected.repository)
    return block('Confirm the repository identity before considering a different checkout.', observed);
  if (observed.currentRevision !== expected.revisionId)
    return restore(observed, 'The checkout differs from the recorded commit.');

  if (!matchesDescriptor(expected, root, descriptor))
    return block(
      'The recorded commit and plugin metadata disagree. Verify the handoff before restoring.',
      observed,
    );
  return {
    ...observed,
    decision: 'matched',
    reason: 'The recorded commit and plugin metadata match the clean checkout.',
  };
}

export function planRestoration(input, ctx, select, checkPath) {
  if (
    !ctx.detect ||
    ctx.declined ||
    ['paths', 'asset', 'operation', 'approval'].some((key) => Object.hasOwn(input, key))
  )
    return block('A restore plan requires permitted local inspection and one dependency only.');
  try {
    const dependency = record(input.dependency, ctx.project);
    if (!dependency) return block('Verify the UE 5.9 host and the exact source plugin record.');
    const state = { ...base, dependency };
    const descriptor = path.join(ctx.dir, dependency.plugin);
    const root = path.dirname(descriptor);
    checkPath(ctx.workspace, descriptor);
    if (!fs.lstatSync(root, { throwIfNoEntry: false })) {
      if ((input.evidence !== undefined && input.evidence !== null) || !missingBoundary(ctx, root, select))
        return block('Reconfirm the missing plugin location and its independent ownership.', state);
      return restore(state, 'The recorded plugin checkout is missing.');
    }
    const marker = fs.lstatSync(path.join(root, '.git'), { throwIfNoEntry: false });
    if (!marker?.isFile() && !marker?.isDirectory())
      return block('The existing folder is not a confirmed Git checkout. Preserve it.', state);
    return inspectExisting(ctx, select, input.evidence, state, root, descriptor);
  } catch {
    return block('Cannot safely verify the plugin path or descriptors. Preserve existing work.');
  }
}
