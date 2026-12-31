import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshot } from '../cli/files.mjs';
import { newer } from '../cli/version.mjs';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const entry = 'scripts/version-control.mjs';
const door = 'Content/BP_Door.uasset';
const source = 'Source/Other.cpp';

function fixture(t) {
  const dir = makeTempDir('ecu read recovery ');
  t.after(() => removeDir(dir));
  const project = makeUnrealProject(dir, { name: 'Harbor' });
  const inputs = {
    [door]: 'saved package',
    [source]: 'unrelated work',
    '.git/index': 'already staged',
    '.lore/pending': 'existing pending changes',
  };
  for (const [file, value] of Object.entries(inputs)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), value);
  }
  function contents(folder = dir) {
    return fs.readdirSync(folder, { withFileTypes: true }).map((item) => {
      const file = path.join(folder, item.name);
      return [item.name, item.isDirectory() ? contents(file) : fs.readFileSync(file)];
    });
  }
  const before = contents();
  const asset = {
    path: door,
    provider: 'lore',
    root: dir,
    state: {
      freshness: 'current',
      query: {
        filename: path.join(dir, door),
        isValid: true,
        isUnknown: false,
        isSourceControlled: true,
        isCurrent: true,
        isConflicted: false,
        isModified: false,
        isAdded: false,
        isDeleted: false,
        isIgnored: false,
        isCheckedOut: false,
        isCheckedOutOther: false,
      },
    },
    lock: { freshness: 'current', source: 'provider', state: 'unlocked' },
    editor: { freshness: 'current', dirty: false },
  };
  const staged = {
    path: source,
    provider: 'git',
    root: dir,
    state: { freshness: 'current', gitXY: 'M ' },
    lock: { freshness: 'current', source: 'policy', state: 'not-required' },
  };
  const examples = {
    // An old lock observation can still say unlocked when a refresh times out.
    timeout: { ...asset, state: { ...asset.state, freshness: 'offline', error: 'timeout' } },
    fresh: asset,
    newer: { ...asset, editor: { freshness: 'current', dirty: true } },
    locked: { ...asset, lock: { freshness: 'current', source: 'provider', state: 'other', owner: 'alex' } },
  };
  // Each call supplies a separate observation. No automatic retry or provider connection.
  return (name, runtime = root) => {
    const input = {
      project,
      paths: [door, source],
      confirmed: [
        { path: 'Content', provider: 'lore', root: '.' },
        { path: 'Source', provider: 'git', root: '.' },
      ],
      evidence: { project, files: [examples[name], staged] },
    };
    const result = spawnSync(process.execPath, [path.join(runtime, entry), '--status'], {
      input: JSON.stringify(input),
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, PATH: '' },
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(contents(), before);
    const out = JSON.parse(result.stdout);
    assert.equal(out.readOnly, true);
    assert.deepEqual(
      out.files.map((row) => row.path),
      [door, source],
    );
    return out.files.map((row) => row.report);
  };
}

function interrupted(read) {
  const [timeout, existing] = read('timeout');
  assert.equal(timeout.lock.state, 'unknown');
  assert.equal(timeout.lock.freshness, 'offline');
  assert.equal(timeout.freshness, 'offline');
  assert.equal(timeout.local, 'unknown');
  assert.equal(timeout.editor.state, 'clean');
  assert.match(timeout.attention.join(' '), /offline/);
  const [fresh, unchanged] = read('fresh');
  assert.equal(fresh.local, 'clean');
  assert.equal(fresh.lock.state, 'unlocked');
  assert.deepEqual(fresh.attention, []);
  assert.equal(existing.local, 'staged');
  assert.equal(existing.checkout, 'unsupported');
  assert.equal(existing.revision, 'unknown');
  assert.deepEqual(unchanged, existing);
}

function preservation(read) {
  const [, initial] = read('timeout');
  const [newer, staged] = read('newer');
  assert.equal(newer.editor.state, 'unsaved');
  assert.match(newer.attention.join(' '), /unsaved/i);
  const [locked, preserved] = read('locked');
  assert.equal(locked.lock.owner, 'alex');
  assert.match(locked.attention.join(' '), /locked by another user/i);
  assert.deepEqual(staged, initial);
  assert.deepEqual(preserved, initial);
}

test('1. An offline timeout cannot establish a lock result until a separate current read', (t) => {
  interrupted(fixture(t));
});

test('2. A newer edit or another owner holds recovery and leaves existing work untouched', (t) => {
  preservation(fixture(t));
});

test('3. Codex, Claude and Antigravity deliver the same recovery guidance and read-only examples', (t) => {
  const { files, version } = snapshot(root, ['codex', 'claude', 'antigravity']);
  const read = fixture(t);
  const layouts = [
    ['codex', 'current/', '.codex-build/skills/unreal-standards/', '<ecu>'],
    ['claude', 'current/', 'skills/unreal-standards/', '$' + '{CLAUDE_PLUGIN_ROOT}'],
    ['antigravity', 'agy/', 'skills/ecu-unreal-standards/', '<ecu>'],
  ];
  for (const [client, base, skills, prefix] of layouts) {
    function delivered(file) {
      assert.ok(files[base + file], client + ': ' + file);
      return Buffer.from(files[base + file], 'base64').toString('utf8');
    }
    const guide = skills + 'references/git-workflow.md';
    assert.ok(delivered(skills + 'SKILL.md').includes(prefix + '/' + guide), client);
    const text = delivered(guide);
    assert.ok(text.includes(prefix + '/' + entry + '" --status'), client);
    assert.doesNotMatch(text, /[a-z]:[\\/]Users[\\/]|\/home\/|\/Users\/|TestProject1/i);
    assert.match(text, /offline.*unknown/i);
    assert.match(text, /newer edit.*another user.*stop/i);
    assert.match(text, /no automatic retry/i);
    assert.match(text, /Git ownership and revision.*unsupported.*unknown.*Git LFS/i);
    const runtime = makeTempDir('ecu ' + client + ' package ');
    t.after(() => removeDir(runtime));
    for (const name of [
      entry,
      'scripts/lib/version-control-apply.mjs',
      'scripts/lib/version-control-asset.mjs',
      'scripts/lib/version-control-capabilities.mjs',
      'scripts/lib/version-control-dependency.mjs',
      'scripts/lib/version-control-lore.mjs',
      'scripts/lib/version-control-pilot.mjs',
      'scripts/lib/version-control-preview.mjs',
      'scripts/lib/version-control-status.mjs',
      'scripts/lib/version-control-submission.mjs',
      'scripts/lib/version-control-svn.mjs',
      'scripts/lib/uproject.mjs',
      'scripts/lib/mcp-config.mjs',
    ]) {
      const file = path.join(runtime, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, delivered(name));
    }
    const run = (name) => read(name, runtime);
    interrupted(run);
    preservation(run);
  }
  const locales = fs
    .readdirSync(path.join(root, 'docs'))
    .filter((name) => fs.existsSync(path.join(root, 'docs', name, 'README.md')));
  const guidePath = 'skills/unreal-standards/references/git-workflow.md';
  const guide = fs.readFileSync(path.join(root, guidePath), 'utf8');
  assert.match(guide, /^## Read-only file status$/m);
  const sections = [...guide.matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].toLowerCase().replaceAll(' ', '-'));
  for (const page of ['README.md', ...locales.map((name) => 'docs/' + name + '/README.md')]) {
    const link = path.posix.relative(path.posix.dirname(page), guidePath);
    const contents = fs.readFileSync(path.join(root, page), 'utf8');
    for (const section of [
      'read-only-file-status',
      'apply-one-local-svn-or-lore-operation',
      'plan-plugin-dependency-restoration',
    ]) {
      assert.ok(sections.includes(section), section);
      assert.equal(contents.split('](' + link + '#' + section + ')').length, 2, page + ': ' + section);
    }
  }
  // Release preparation moves these notes out of Unreleased. Later releases must still check their original entry.
  const introduced = '0.15.0';
  const heading = newer(introduced, version) ? '[Unreleased]' : `[${introduced}] - `;
  const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
  assert.match(changelog, /^## \[Unreleased\]$/m);
  const notes = changelog.split(/^## /m).find((block) => block.startsWith(heading));
  assert.ok(notes, `Missing changelog section ${heading}`);
  assert.match(notes, /SVN.*Lore/);
  assert.match(notes, /reusable plugin/i);
});
