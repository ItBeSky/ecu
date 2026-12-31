import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshot } from '../cli/files.mjs';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const guide = 'unreal-standards/references/git-workflow.md';
const source = fs.readFileSync(path.join(root, 'skills', guide), 'utf8');
const heading = 'Recommend a provider for new work';

function section(text) {
  const start = text.indexOf('### ' + heading);
  assert.ok(start >= 0, 'Missing guidance for a new project or plugin');
  return text.slice(start).split(/\r?\n##+ /)[0].trim().replaceAll('\r\n', '\n');
}

test('new work gets a scoped suggestion with a reason and a choice', () => {
  const advice = section(source);
  assert.match(advice, /reusable.*code-only.*Git.*GitHub/i);
  assert.match(advice, /reusable.*large.*Git LFS.*Lore/i);
  assert.match(advice, /new.*game.*assets.*Lore.*experimental/i);
  assert.match(advice, /project-specific.*host.*provider/i);
  assert.match(advice, /\(Recommended\)/);
  assert.match(advice, /another system.*none/i);
  assert.match(advice, /read-only/i);
  assert.match(advice, /do not.*create.*connect.*configure/i);
});

test('existing choices, independent plugin ownership and opting out take precedence', (t) => {
  const dir = makeTempDir('ecu provider advice ');
  t.after(() => removeDir(dir));
  const project = makeUnrealProject(dir, { name: 'Harbor' });
  const child = 'Plugins/OpenVoxel';
  fs.mkdirSync(path.join(dir, '.lore'));
  fs.mkdirSync(path.join(dir, child, '.git'), { recursive: true });
  const paths = ['Content/Harbor.umap', child + '/OpenVoxel.uplugin'];
  const before = fs.readdirSync(dir, { recursive: true }).sort();
  function select(confirmed) {
    const run = spawnSync(process.execPath, [path.join(root, 'scripts/version-control.mjs'), '--detect'], {
      cwd: dir,
      input: JSON.stringify({ project, paths, confirmed }),
      env: { ...process.env, PATH: '' },
      encoding: 'utf8',
    });
    assert.equal(run.status, 0, run.stderr);
    const result = JSON.parse(run.stdout);
    assert.equal(result.question, null);
    return result.files.map((file) => [file.status, file.provider]);
  }
  const host = { path: '.', root: '.', provider: 'lore', exclude: [child] };
  assert.deepEqual(select([host, { path: child, root: child, provider: 'git' }]), [
    ['confirmed', 'lore'],
    ['confirmed', 'git'],
  ]);
  assert.deepEqual(select([{ path: '.', provider: 'none' }]), [
    ['unmanaged', 'none'],
    ['unmanaged', 'none'],
  ]);
  assert.deepEqual(fs.readdirSync(dir, { recursive: true }).sort(), before);
  const advice = section(source);
  assert.match(advice, /confirmed.*none.*without asking again/i);
  assert.match(advice, /existing.*unknown.*ask/i);
  assert.match(advice, /Lore.*OpenVoxel.*Git/i);
});

test('Codex, Claude and Antigravity deliver the same advice through the existing skills', () => {
  const { files } = snapshot(root, ['codex', 'claude', 'antigravity']);
  const layouts = [
    ['current/', '.codex-build/skills/', '<ecu>'],
    ['current/', 'skills/', '$' + '{CLAUDE_PLUGIN_ROOT}'],
    ['agy/', 'skills/ecu-', '<ecu>'],
  ];
  for (const [base, skills, prefix] of layouts) {
    const read = (file) => {
      const key = base + skills + file;
      assert.ok(files[key], key);
      return Buffer.from(files[key], 'base64').toString('utf8');
    };
    assert.equal(section(read(guide)), section(source));
    for (const skill of ['plan', 'new-editor-plugin', 'unreal-standards']) {
      const text = read(skill + '/SKILL.md');
      const route = text.split('\n').find((line) => line.includes(heading));
      assert.ok(route?.includes(prefix + '/' + skills + guide), base + skills + skill);
    }
  }
});
