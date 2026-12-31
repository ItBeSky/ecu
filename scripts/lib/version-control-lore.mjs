// UE 5.9 Win64 pilot. The trusted native client must already be connected to a local repository.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';
import { check, local, snapshot } from './version-control-pilot.mjs';

function client(root) {
  check(process.platform === 'win32', 'This Lore pilot requires Windows.');
  const exe = path.join(local(process.env.ECU_LORE_BIN), 'lore.exe');
  const relative = path.relative(root, exe);
  check(
    (relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) && fs.lstatSync(exe).isFile(),
    'Use a trusted Lore installation outside the working copy.',
  );
  check(
    !Object.keys(process.env).some((k) => /^LORE_/i.test(k)),
    'Lore environment overrides require separate review.',
  );
  return (...args) => {
    const result = spawnSync(exe, ['--no-block', '--non-interactive', '--no-pager', ...args], {
      cwd: root,
      windowsHide: true,
      encoding: 'utf8',
      timeout: 15000,
      maxBuffer: 1024 * 1024,
    });
    check(
      !result.error && result.status === 0 && !result.stderr.trim(),
      'Lore could not confirm the requested operation.',
    );
    return result.stdout.replaceAll('\r\n', '\n').trim();
  };
}

function binding(run, repository, scope) {
  // Confirm the configured destination before any online query.
  const info = run('--offline', 'repository', 'info');
  const first = /^([A-Za-z0-9_.-]+) \(([0-9a-f]{32})\)\n/.exec(info);
  const remote = /^Remote URL: (.+)$/m.exec(info)?.[1];
  const instance = /^Instance: ([0-9a-f]{32})$/m.exec(info)?.[1];
  check(first && instance && remote + '/' + first[1] === repository, 'Lore repository or instance changed.');
  const actor = run('--offline', 'repository', 'config', 'get', 'identity');
  check(actor === scope.actor, 'Lore identity changed.');
  const branch = run('branch', 'info');
  const current = /^Branch (.+)\n +ID: ([0-9a-f]{32})$/m.exec(branch);
  check(current && current[1] === scope.workspaceId, 'Lore branch changed.');
  return { uuid: first[2], instance, actor, branchId: current[2] };
}

// Lore 0.15 has no structured list output. Accept only complete, recognisable
// inventories. An empty stream, partial table or unknown format is inconclusive.
const unknownMount = 'Cannot verify Lore mount ownership. Review Links and Layers separately.';

function linkPaths(text) {
  if (text === 'No links found in this repository') return [];
  return text.split(/\n+(?=Link )/).flatMap((block) => {
    const [id, branch, revision, flags, heading, ...rows] = block.trimEnd().split('\n');
    check(
      /^Link [a-f0-9]{32}$/.test(id) &&
        /^ {2}Branch: [a-f0-9]{32}(?: \[tracking\])?$/.test(branch) &&
        /^ {2}Revision: [a-f0-9]{64}$/.test(revision) &&
        /^ {2}Flags: .+$/.test(flags) &&
        heading === '  Mounts:' &&
        rows.length > 0,
      unknownMount,
    );
    return rows.map((row) => /^ {4}([^<>]+) <- [^<>]+$/.exec(row)?.[1]);
  });
}

function layerPaths(text) {
  if (text === 'No layers') return [];
  const [heading, ...rows] = text.split('\n');
  check(/^Repository +Revision +Paths$/.test(heading) && rows.length > 0, unknownMount);
  return rows.map((row) => /^[a-f0-9]{32} +[a-f0-9]{64} +[^<>]+ -> ([^<>]+)$/.exec(row)?.[1]);
}

export function checkLoreMounts(name, links, layers) {
  for (const mount of [...linkPaths(links), ...layerPaths(layers)]) {
    check(
      mount && mount.split('/').every((part) => /^[\p{L}\p{N}_. -]+$/u.test(part) && !/[. ]$/.test(part)),
      unknownMount,
    );
    const file = name.toUpperCase();
    const folder = mount.toUpperCase();
    check(
      file !== folder && !file.startsWith(folder + '/') && !folder.startsWith(file + '/'),
      'A Lore Link or Layer mount overlaps this file. Review its owning repository separately.',
    );
  }
}

function state(run, name, scope, uuid, staged) {
  const [repo, branch, remote, sync, ...changes] = run('status', '--', name).split('\n');
  const head = /^Remote revision (\d+) -> ([0-9a-f]{64})$/.exec(remote);
  check(
    repo === 'Repository ' + uuid &&
      head &&
      head[1] === scope.files[0].revisionId &&
      branch === 'On branch ' + scope.workspaceId + ' revision ' + head[1] + ' -> ' + head[2] &&
      sync === 'Local branch in sync with remote',
    'Expected the confirmed Lore branch and current revision.',
  );
  check(
    changes.join('\n').trim() === (staged ? 'Changes staged for commit:\nA ' + name : ''),
    'Unexpected Lore staging or conflict state.',
  );
  return head[2];
}

function fileInfo(run, name, adding, staged) {
  const info = run('file', 'info', '--local', name);
  const hash = /^Hash: +([0-9a-f]{64})$/m.exec(info)?.[1];
  const localHash = /^Local hash: +([0-9a-f]{64})$/m.exec(info)?.[1];
  const status = /^Status: +(.+)$/m.exec(info)?.[1];
  const empty = '0'.repeat(64);
  const expected = adding
    ? status === 'Added' && hash === empty && localHash && (staged ? localHash !== empty : localHash === empty)
    : status === '-' && hash && hash !== empty && hash === localHash;
  check(
    /^Path: +(.+)$/m.exec(info)?.[1] === name && /^Type: +file$/m.test(info) && expected,
    'Expected a clean tracked Lore file or a genuinely new addition.',
  );
  return hash;
}

export function openLore(scope, repository) {
  check(
    typeof repository === 'string' && /^lore:\/\/127\.0\.0\.1:[1-9]\d{0,4}\/[A-Za-z0-9_.-]+$/.test(repository),
    'Expected an explicit local Lore repository.',
  );
  const root = local(scope.root);
  const target = scope.files[0];
  const file = path.join(path.dirname(scope.project), target.path);
  const name = path.relative(root, file).split(path.sep).join('/');
  check(
    /^[\p{L}\p{N}_][\p{L}\p{N}_ .\-/]*$/u.test(name) &&
      !name.split('/').some((part) => /^\.lore/i.test(part) || /[. ]$/.test(part)),
    'Expected a literal file in the Lore working copy.',
  );
  const adding = scope.operation === 'add';
  const run = client(root);
  function inspect(applied = false) {
    check(fs.lstatSync(path.join(root, '.lore')).isDirectory(), 'Missing local Lore workspace.');
    const disk = snapshot(file);
    checkLoreMounts(name, run('--offline', 'link', 'list'), run('--offline', 'layer', 'list'));
    const identity = binding(run, repository, scope);
    const staged = applied && adding;
    const revision = state(run, name, scope, identity.uuid, staged);
    const hash = fileInfo(run, name, adding, staged);
    const expected =
      applied && !adding
        ? 'Locks found:\n' + name + ' by ' + identity.actor + ' on branch ' + identity.branchId
        : 'Locks found:';
    check(run('lock', 'query', '--path', name) === expected, 'Unexpected Lore lock or unknown lock status.');
    check(isDeepStrictEqual(snapshot(file), disk), 'File changed during Lore inspection.');
    return { ...identity, revision, hash, disk };
  }
  function apply(before) {
    try {
      // Lore checkout is a lock acquisition. Never force, scan, submit or retry.
      if (adding) run('stage', '--', name);
      else run('lock', 'acquire', '--', name);
      check(isDeepStrictEqual(inspect(true), before), 'File, workspace or revision changed.');
      return {
        readOnly: false,
        executed: true,
        decision: 'verified',
        operation: scope.operation,
        path: target.path,
        state: adding ? 'staged-for-add' : 'locked-by-current-user',
      };
    } catch {
      return {
        readOnly: false,
        executed: true,
        decision: 'unknown',
        path: target.path,
        reason:
          'Lore was invoked but its result was not verified. Inspect this file before any further action. Do not retry.',
      };
    }
  }
  return { inspect, apply };
}
