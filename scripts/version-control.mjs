#!/usr/bin/env node
// Resolve the user's UE project mapping. Marker detection reads names and types only.
// No provider commands, editor connections, config parsing, or saved choices.
import fs from 'node:fs';
import path from 'node:path';
import { uniqueProject } from './lib/uproject.mjs';
import { packageScope, statusReport } from './lib/version-control-status.mjs';

const markers = [
  ['git', '.git', 'either'],
  ['lore', '.lore', 'directory'],
  ['perforce', '.p4config', 'file'],
  ['svn', '.svn', 'directory'],
  ['plastic', '.plastic', 'directory'],
];
const providers = new Set([...markers.map(([provider]) => provider), 'none', 'other']);
const options =
  'Lore, Git with or without LFS, Perforce, SVN, Unity Version Control (Plastic SCM), other, or none';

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
    value.split(/[\\/]/).includes('..')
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
  const found = new Map();
  const isDir = fs.lstatSync(target, { throwIfNoEntry: false })?.isDirectory();
  let root = isDir ? target : path.dirname(target);
  while (contains(workspace, root)) {
    for (const [provider, name, kind] of markers) {
      if (found.has(provider)) continue;
      const flag = fs.lstatSync(path.join(root, name), { throwIfNoEntry: false });
      if (!flag) continue;
      const valid = (kind !== 'file' && flag.isDirectory()) || (kind !== 'directory' && flag.isFile());
      if (!valid) throw Error('Unexpected or linked workspace marker. Confirm the workspace manually.');
      // A .git file marks the worktree here. Never follow its pointer to a private Git directory.
      found.set(provider, { provider, root });
    }
    if (!path.relative(workspace, root)) break;
    root = path.dirname(root);
  }
  return [...found.values()];
}

function mapping(scope, dir, workspace) {
  if (!providers.has(scope?.provider)) throw Error('Unknown provider. Ask the user or choose other.');
  const base = relativeTo(dir, scope.path);
  const root = scope.root === undefined ? undefined : relativeTo(workspace, scope.root);
  if (root && !contains(root, base)) throw Error('Confirmed root does not contain its mapped scope.');
  return { base, root, provider: scope.provider };
}

function confirmedRoot(choice, candidates) {
  const match = candidates.find((c) => c.provider === choice.provider);
  const nested = candidates.some((c) => c.root !== choice.base && contains(choice.base, c.root));
  if (nested || (candidates.length && !match) || (choice.root && match && choice.root !== match.root)) return null;
  return choice.root ?? match?.root;
}

function resolveFile(file, ctx) {
  const { dir, workspace, confirmed, detect, declined } = ctx;
  const stop = (reason, candidates = [], needsChoice = false) => ({
    path: file,
    status: 'unresolved',
    reason,
    candidates,
    needsChoice,
  });
  try {
    const target = relativeTo(dir, file);
    checkPath(workspace, target);
    const matches = confirmed.filter((c) => contains(c.base, target));
    if (matches.length > 1) return stop('Overlapping provider mappings.', [], !declined);
    const choice = matches[0];
    if (choice?.provider === 'none') return { path: file, status: 'unmanaged', provider: 'none' };
    if (choice?.provider === 'other') return stop('Other provider. Use manual guidance only.');
    if (declined && !choice) return stop('Selection declined.');
    const candidates = detect && !declined ? detectMarkers(workspace, target) : [];
    if (!choice) return stop('No confirmed mapping.', candidates, true);

    const root = confirmedRoot(choice, candidates);
    if (root === null)
      return stop('Workspace evidence changed or a nested workspace needs confirmation.', candidates, true);
    return { path: file, status: 'confirmed', provider: choice.provider, root };
  } catch (error) {
    return stop(error.code ? 'Could not inspect the selected path safely.' : error.message);
  }
}

function resolveProject(input, detect, status) {
  const selected = localPath(input.project);
  if (!/\.uproject$/i.test(selected)) throw Error('Specify one .uproject file.');
  const dir = path.dirname(selected);
  const workspace = input.workspace === undefined ? dir : localPath(input.workspace);
  if (!fs.lstatSync(workspace).isDirectory()) throw Error('Expected a local workspace directory.');
  checkPath(workspace, selected);
  const project = uniqueProject(selected);
  const { paths, confirmed = [], declined = false } = input;
  if (
    !Array.isArray(paths) ||
    !paths.length ||
    paths.some((file) => typeof file !== 'string') ||
    !Array.isArray(confirmed) ||
    typeof declined !== 'boolean'
  )
    throw Error('Invalid selection request.');
  const ctx = { dir, workspace, detect, declined, confirmed: confirmed.map((c) => mapping(c, dir, workspace)) };
  const links = status ? packageScope(input) : new Map();
  const targets = new Set(paths);
  for (const packages of links.values()) {
    for (const file of packages ?? []) targets.add(file);
  }
  const files = [...targets].map((file) => resolveFile(file, ctx));
  const pending = files.find((f) => f.needsChoice);
  const question = pending ? 'Which system manages ' + pending.path + ' (' + options + ')?' : null;
  const selection = { project, workspace, files, question };
  return status ? statusReport(selection, input.evidence, links) : selection;
}

async function main() {
  const args = process.argv.slice(2);
  if (new Set(args).size !== args.length || args.some((arg) => !['--detect', '--status'].includes(arg)))
    throw Error('Usage: node version-control.mjs [--detect] [--status] with a JSON request on stdin.');
  let text = '';
  for await (const chunk of process.stdin.setEncoding('utf8')) text += chunk;
  const input = JSON.parse(text.replace(/^\uFEFF/, ''));
  const result = resolveProject(input, args.includes('--detect'), args.includes('--status'));
  process.stdout.write(JSON.stringify(result) + '\n');
}

main().catch((error) => {
  console.error(error instanceof SyntaxError ? 'Invalid selection JSON.' : error.message);
  process.exitCode = 1;
});
