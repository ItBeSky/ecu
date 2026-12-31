#!/usr/bin/env node
// Resolve the user's UE project mapping. Marker detection reads names and types only.
// Only the separate --apply session can contact a provider. No saved choices.
import fs from 'node:fs';
import path from 'node:path';
import { uniqueProject } from './lib/uproject.mjs';
import { packageScope, statusReport } from './lib/version-control-status.mjs';
import { capabilityReport } from './lib/version-control-capabilities.mjs';
import { reviewRequest } from './lib/version-control-preview.mjs';

const markers = [
  ['git', '.git', 'either'],
  ['lore', '.lore', 'directory'],
  ['perforce', '.p4config', 'file'],
  ['svn', '.svn', 'directory'],
  ['plastic', '.plastic', 'directory'],
];
const providers = new Set([...markers.map(([provider]) => provider), 'none', 'other']);
const options = 'Git with or without LFS, Lore, Perforce, SVN, Plastic SCM, other, or none';

function contains(root, target) {
  const rel = path.relative(root, target);
  return !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep);
}

function localPath(value) {
  if (typeof value !== 'string' || !path.isAbsolute(value) || /^[\\/]{2}|\p{Cc}/u.test(value))
    throw Error('Use an absolute local project or workspace path.');
  return path.resolve(value);
}

function relativeTo(root, value) {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    /[:\p{Cc}]/u.test(value) ||
    path.win32.isAbsolute(value) ||
    value
      .split(/[\\/]/)
      .some((part) => part !== '.' && (/[. ]$|[*?]/.test(part) || /^\.(git|lore|svn|plastic)$/i.test(part)))
  )
    throw Error('Expected a relative path inside the selected scope.');
  return path.resolve(root, value.replaceAll('\\', '/'));
}

// Never follow a linked project directory or a target out of the selected workspace.
// Missing components are valid for a proposed new file.
function checkPath(workspace, target) {
  if (!contains(workspace, target)) throw Error('Path outside the selected workspace.');
  let current = workspace;
  for (const part of path.relative(workspace, target).split(path.sep)) {
    current = path.join(current, part);
    const info = fs.lstatSync(current, { throwIfNoEntry: false });
    if (!info) break;
    if (info.isSymbolicLink()) throw Error('Linked path needs separate confirmation.');
  }
}

function detectMarkers(workspace, target) {
  const found = [];
  const isDir = fs.lstatSync(target, { throwIfNoEntry: false })?.isDirectory();
  let root = isDir ? target : path.dirname(target);
  while (contains(workspace, root)) {
    for (const [provider, name, kind] of markers) {
      const flag = fs.lstatSync(path.join(root, name), { throwIfNoEntry: false });
      if (!flag) continue;
      const valid = (kind !== 'file' && flag.isDirectory()) || (kind !== 'directory' && flag.isFile());
      if (!valid) throw Error('Unexpected or linked workspace marker. Confirm the workspace manually.');
      // A .git file marks the worktree here. Never follow its pointer to a private Git directory.
      found.push({ provider, root });
    }
    if (!path.relative(workspace, root)) break;
    root = path.dirname(root);
  }
  return found;
}

function mapping(scope, dir, workspace) {
  if (!providers.has(scope?.provider)) throw Error('Unknown provider. Ask the user or choose other.');
  const base = relativeTo(dir, scope.path);
  const root = scope.root === undefined ? undefined : relativeTo(workspace, scope.root);
  if (root && !contains(root, base)) throw Error('Confirmed root does not contain its mapped scope.');
  const exclude = scope.exclude === undefined ? [] : scope.exclude;
  if (!Array.isArray(exclude)) throw Error('Expected a list of project-relative repository exclusions.');
  const boundaries = exclude.map((name) => {
    const folder = relativeTo(dir, name);
    if (!inside(base, folder)) throw Error('A repository exclusion must be strictly inside its parent mapping.');
    return folder;
  });
  return { base, root, provider: scope.provider, boundaries };
}

function inside(base, child) {
  return contains(base, child) && path.relative(base, child) !== '';
}

// The parent and child must each have a matching marker. Keep both markers
// when the two repositories use the same provider, including Git worktrees.
function verifyScope(scope, candidates, boundary, isChild, stop) {
  const visible = boundary ? candidates.filter((c) => !contains(boundary, c.root)) : candidates;
  const nested = visible.find((c) => inside(scope.base, c.root));
  if (nested) return stop('Nested workspace needs confirmation.', candidates, true, nested.root);
  const match = visible.find((c) => c.provider === scope.provider);
  if (isChild || boundary) {
    if (
      !match ||
      (isChild && path.relative(scope.base, match.root)) ||
      visible.some((c) => c !== match && !path.relative(c.root, match.root))
    )
      return stop('Missing or conflicting repository boundary.', candidates, true, scope.base);
  }
  if ((visible.length && !match) || (scope.root && match && path.relative(scope.root, match.root)))
    return stop('Workspace evidence changed.', candidates, true, scope.base);
  return { provider: scope.provider, root: scope.root ?? match?.root };
}

// Walk parent to child only across explicitly excluded folders. Never
// resolve ambiguous ownership by silently choosing the longest path.
function owner(target, ctx, stop) {
  const { workspace, confirmed, detect, declined } = ctx;
  const scopes = confirmed.filter((s) => contains(s.base, target)).sort((a, b) => a.base.length - b.base.length);
  if (scopes.length === 1 && !scopes[0].boundaries.length && ['none', 'other'].includes(scopes[0].provider))
    return { provider: scopes[0].provider };
  if (declined) return stop('Selection declined.');
  const candidates = detect ? detectMarkers(workspace, target) : [];
  if (!scopes.length) {
    const nested = candidates.find((c) => inside(ctx.dir, c.root));
    return stop('No confirmed mapping.', candidates, true, nested?.root);
  }
  let result;
  for (const [i, scope] of scopes.entries()) {
    const next = scopes[i + 1];
    const exclusions = scope.boundaries.filter((folder) => contains(folder, target));
    const [boundary] = exclusions;
    if (exclusions.length > 1 || (next && (!boundary || path.relative(boundary, next.base))))
      return stop('Overlapping provider mappings.', candidates, true);
    if (boundary && !next) return stop('Excluded folder needs its own mapping.', candidates, true, boundary);
    if (boundary && !detect) return stop('Nested repository boundaries require a local marker check.');
    result = verifyScope(scope, candidates, boundary, i > 0, stop);
    if (result.status === 'unresolved') return result;
  }
  return result;
}

function resolveFile(file, ctx) {
  const { dir, workspace } = ctx;
  const stop = (reason, candidates = [], needsChoice = false, boundary) => ({
    path: file,
    status: 'unresolved',
    reason,
    candidates,
    needsChoice,
    ...(boundary && { boundary: path.relative(dir, boundary).split(path.sep).join('/') || '.' }),
  });
  try {
    const target = relativeTo(dir, file);
    checkPath(workspace, target);
    const choice = owner(target, ctx, stop);
    if (choice.status === 'unresolved') return choice;
    if (choice.provider === 'none') return { path: file, status: 'unmanaged', provider: 'none' };
    if (choice.provider === 'other') return stop('Other provider. Use manual guidance only.');
    return { path: file, status: 'confirmed', ...choice };
  } catch (error) {
    return stop(error.code ? 'Could not inspect the selected path safely.' : error.message);
  }
}

function ownershipQuestion(pending, dir) {
  if (!pending) return null;
  const { boundary, candidates } = pending;
  if (boundary && candidates.length === 2) {
    const [child, parent] = candidates;
    const names = { git: 'Git', lore: 'Lore', svn: 'SVN', perforce: 'Perforce', plastic: 'Plastic SCM' };
    if (!path.relative(path.join(dir, boundary), child.root) && inside(parent.root, child.root))
      return (
        'Should ' +
        names[child.provider] +
        ' manage ' +
        boundary +
        ' separately from the parent ' +
        names[parent.provider] +
        ' workspace?'
      );
  }
  return 'Which system manages ' + (boundary ?? pending.path) + ' (' + options + ')?';
}

function projectContext(input, flags) {
  const selected = localPath(input.project);
  if (!/\.uproject$/i.test(selected)) throw Error('Specify one .uproject file.');
  const dir = path.dirname(selected);
  const workspace = input.workspace === undefined ? dir : localPath(input.workspace);
  if (!fs.lstatSync(workspace).isDirectory()) throw Error('Expected a local workspace directory.');
  checkPath(workspace, selected);
  const project = uniqueProject(selected);
  const { confirmed = [], declined = false } = input;
  if (!Array.isArray(confirmed) || typeof declined !== 'boolean') throw Error('Invalid selection request.');
  return {
    project,
    dir,
    workspace,
    detect: flags.has('--detect'),
    declined,
    confirmed: confirmed.map((c) => mapping(c, dir, workspace)),
  };
}

function selectPaths(ctx, targets) {
  const files = [...targets].map((file) => resolveFile(file, ctx));
  const question = ownershipQuestion(
    files.find((f) => f.needsChoice),
    ctx.dir,
  );
  return { project: ctx.project, workspace: ctx.workspace, files, question };
}

function resolveProject(input, flags) {
  const { paths } = input;
  if (
    Object.hasOwn(input, 'asset') ||
    Object.hasOwn(input, 'dependency') ||
    !Array.isArray(paths) ||
    !paths.length ||
    paths.some((file) => typeof file !== 'string')
  )
    throw Error('Invalid selection request.');
  const ctx = projectContext(input, flags);
  const status = flags.has('--status');
  const capabilities = flags.has('--capabilities');
  const links = status || capabilities ? packageScope(input) : new Map();
  const targets = new Set(paths);
  for (const packages of links.values()) {
    for (const file of packages ?? []) targets.add(file);
  }
  const selection = selectPaths(ctx, targets);
  const result = status ? statusReport(selection, input.evidence, links) : selection;
  return capabilities ? capabilityReport(result, input) : result;
}

async function readOnlyPlan(mode, input, flags) {
  const ctx = projectContext(input, flags);
  const select = (paths) => selectPaths(ctx, paths);
  if (mode === '--restore-plan') {
    const { planRestoration } = await import('./lib/version-control-dependency.mjs');
    return planRestoration(input, ctx, select, checkPath);
  }
  if (mode === '--submission-review') {
    const { reviewSubmission } = await import('./lib/version-control-submission.mjs');
    return reviewSubmission(input, ctx, select);
  }
  const { planAsset } = await import('./lib/version-control-asset.mjs');
  return planAsset(input, ctx.project, select);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--apply') {
    const { applySession } = await import('./lib/version-control-apply.mjs');
    // Recheck repository boundaries on both sides of interactive approval.
    const review = (input, deciding) =>
      reviewRequest(input, deciding, () =>
        resolveProject(input, new Set(['--detect', '--status', '--capabilities'])),
      );
    const result = await applySession(review);
    process.stdout.write(JSON.stringify(result) + '\n');
    return;
  }
  const flags = new Set(args);
  const mode = ['--restore-plan', '--asset-plan', '--submission-review'].find((option) => flags.has(option));
  const allowed = mode
    ? [mode, '--detect']
    : ['--detect', '--status', '--capabilities', '--preview', '--approval'];
  if (
    flags.size !== args.length ||
    args.some((arg) => !allowed.includes(arg)) ||
    (flags.has('--preview') && flags.has('--approval'))
  )
    throw Error(
      'Usage: node version-control.mjs [--detect] [--status] [--capabilities] [--preview | --approval], --asset-plan [--detect], --submission-review --detect, --restore-plan --detect or --apply alone.',
    );
  let text = '';
  for await (const chunk of process.stdin.setEncoding('utf8')) text += chunk;
  const input = JSON.parse(text.replace(/^\uFEFF/, ''));
  if (mode) {
    const plan = await readOnlyPlan(mode, input, flags);
    process.stdout.write(JSON.stringify(plan) + '\n');
    return;
  }
  const review = flags.has('--preview') || flags.has('--approval');
  if (review) flags.add('--status').add('--capabilities');
  const result = review
    ? reviewRequest(input, flags.has('--approval'), () => resolveProject(input, flags))
    : resolveProject(input, flags);
  process.stdout.write(JSON.stringify(result) + '\n');
}

main().catch((error) => {
  console.error(error instanceof SyntaxError ? 'Invalid selection JSON.' : error.message);
  process.exitCode = 1;
});
