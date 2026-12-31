// UE 5.9 Win64 native SVN pilot. Never run a binary or read a client config from the project.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { spawnSync } from 'node:child_process';
import { check, local, snapshot } from './version-control-pilot.mjs';

function client() {
  check(process.platform === 'win32', 'This SVN pilot requires UE 5.9 on Windows.');
  const engine = path.join(local(process.env.UE_ENGINE_DIR), 'Engine');
  const build = JSON.parse(fs.readFileSync(path.join(engine, 'Build', 'Build.version'), 'utf8'));
  check(build.MajorVersion === 5 && build.MinorVersion === 9, 'Expected UE 5.9.');
  const exe = path.join(engine, 'Binaries', 'ThirdParty', 'svn', 'Win64', 'svn.exe');
  check(fs.lstatSync(exe).isFile(), 'Bundled SVN client is unavailable.');
  return exe;
}

function run(exe, cfg, args) {
  const result = spawnSync(exe, ['--non-interactive', '--no-auth-cache', '--config-dir', cfg, ...args], {
    cwd: cfg,
    windowsHide: true,
    encoding: 'utf8',
    timeout: 15000,
    maxBuffer: 1024 * 1024,
  });
  // Neither diagnostic text nor lock tokens leave the adapter.
  check(
    !result.error && result.status === 0 && !result.stderr.trim(),
    'SVN could not confirm the requested operation.',
  );
  return result.stdout.trim();
}

// Inspect only SVN's machine-generated status for one explicit target. Attribute order varies.
function status(runSvn, file, adding) {
  // A new path has no server revision. Check its versioned parent separately.
  const remoteCheck = adding ? [] : ['--show-updates'];
  const xml = runSvn([
    'status',
    '--xml',
    '--verbose',
    ...remoteCheck,
    '--no-ignore',
    '--ignore-externals',
    '--depth',
    'empty',
    '--',
    file,
  ]);
  check(
    (xml.match(/<entry\s/g) ?? []).length === 1 && (adding || /<against\s+revision="\d+"/.test(xml)),
    'SVN did not return a single current file status.',
  );
  const wc = xml.match(/<wc-status\s+([^>]*)>([\s\S]*?)<\/wc-status>/);
  const remote = xml.match(/<repos-status\s+([^>]*)>([\s\S]*?)<\/repos-status>/);
  check(
    wc && !/\b(?:switched|tree-conflicted|wc-locked|copied|file-external)="true"/.test(wc[1]),
    'Conflicted, switched or ambiguous SVN file.',
  );
  check(/\bprops="(?:none|normal)"/.test(wc[1]), 'Local property changes need review.');
  if (remote) {
    check(
      /\bitem="none"/.test(remote[1]) && /\bprops="none"/.test(remote[1]),
      'A newer repository change needs review.',
    );
  }
  const token = (section) => section?.[2].match(/<token>\s*([^<\s]+)\s*<\/token>/)?.[1];
  const ours = token(wc);
  const locked = /<lock>/.test(xml);
  return {
    item: wc[1].match(/\bitem="([^"]+)"/)?.[1],
    locked,
    owned: Boolean(locked && ours && ours === token(remote)),
  };
}

function workspace(runSvn, parent, root, repo) {
  const info = (field) => runSvn(['info', '--show-item', field, '--', parent]);
  check(path.relative(local(info('wc-root')), root) === '', 'SVN working copy changed.');
  const uri = info('repos-root-url');
  check(
    /^file:\/\/\/[a-z]:\//i.test(uri) && path.relative(local(fileURLToPath(uri)), repo) === '',
    'Only the confirmed local SVN repository is supported.',
  );
  const uuid = info('repos-uuid');
  check(/^[0-9a-f-]{36}$/i.test(uuid), 'Missing SVN repository identity.');
  return { uuid, url: info('relative-url'), revision: info('revision') };
}

export function openSvn(scope, repository) {
  const root = local(scope.root);
  const repo = local(repository);
  const target = scope.files[0];
  const file = path.join(path.dirname(scope.project), target.path);
  check(
    !file.includes('@') && !file.split(path.sep).some((part) => /^\.svn$/i.test(part) || /[. ]$/.test(part)),
    'Target must be a literal project file outside SVN metadata.',
  );
  const adding = scope.operation === 'add';
  const anchor = adding ? path.dirname(file) : file;
  const exe = client();
  const cfg = fs.mkdtempSync(path.join(os.tmpdir(), 'ecu-svn-config-'));
  const runSvn = (args) => run(exe, cfg, args);
  function inspect() {
    const disk = snapshot(file);
    const binding = workspace(runSvn, anchor, root, repo);
    check(binding.revision === target.revisionId, 'SVN base revision changed.');
    if (adding) {
      const head = runSvn(['info', '--show-item', 'revision', '-r', 'HEAD', '--', anchor]);
      check(head === binding.revision, 'The versioned parent needs a current revision before adding a file.');
    }
    const current = status(runSvn, file, adding);
    check(!current.locked, 'An SVN lock already exists. No lock was taken or replaced.');
    check(current.item === (adding ? 'unversioned' : 'normal'), 'Unexpected SVN file state.');
    check(isDeepStrictEqual(disk, snapshot(file)), 'Target changed while inspecting SVN.');
    return { ...binding, disk };
  }
  function apply(before) {
    // Both Unreal checkout and an explicit SVN lock acquire the same working-copy lock.
    // Never use force, a recursive add, a shell, a commit or an automatic rollback.
    try {
      runSvn(adding ? ['add', '--depth', 'empty', '--no-auto-props', '--', file] : ['lock', '--', file]);
      const current = status(runSvn, file, adding);
      const sameFile = isDeepStrictEqual(before.disk, snapshot(file));
      const verified = adding
        ? current.item === 'added' && !current.locked
        : current.item === 'normal' && current.owned;
      check(sameFile && verified, 'Unverified result.');
      if (!adding) fs.accessSync(file, fs.constants.W_OK);
      return {
        readOnly: false,
        executed: true,
        decision: 'verified',
        operation: scope.operation,
        path: target.path,
        state: adding ? 'scheduled-for-add' : 'locked-by-this-workspace',
        ...(adding ? {} : { lockVerifiedBy: 'matching-lock-tokens' }),
      };
    } catch {
      return {
        readOnly: false,
        executed: true,
        decision: 'unknown',
        path: target.path,
        reason:
          'SVN was invoked but its result was not verified. Inspect this file before any further action. Do not retry.',
      };
    }
  }
  return { inspect, apply, close: () => fs.rmSync(cfg, { recursive: true, force: true }) };
}
