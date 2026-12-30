import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshot } from '../cli/files.mjs';
import { targets, portable, nativeTargets, isBundle } from '../cli/targets.mjs';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const entry = 'scripts/optimize-level.mjs';
const { expected, selection, ...fixture } = JSON.parse(read('tests/fixtures/optimize-level.json'));

function run(input, cwd = root) {
  const result = spawnSync(process.execPath, [path.join(root, entry), '--json'], {
    cwd, encoding: 'utf8', input: JSON.stringify(input),
  });
  assert.equal(result.status, 0, result.error?.message || result.stderr);
  return JSON.parse(result.stdout);
}

test('1. Functional parity with the recorded UE 5.9 observations for all 40 checks', () => {
  const { report, markdown } = run(fixture);
  assert.equal(Object.keys(report.coverage).length, 40);
  assert.equal(report.observations.length, 76);
  assert.deepEqual(report.totals, { match: 25, clear: 45, unknown: 0, 'n/a': 6 });
  assert.equal(report.groups.reduce((n, g) => n + g.findings.length, 0), 23);
  for (const { actor, component, checks } of expected) {
    const observations = report.observations.filter(o => o.actor === actor && o.component === component);
    assert.deepEqual(observations.map(o => [o.id, o.state, o.value]), checks, component);
  }
  for (const id of Object.keys(report.coverage)) assert.ok(markdown.includes(id), id);
  assert.doesNotMatch(markdown, /tracked files were unchanged/);
});

test('2. Portable in an existing project without ECU files or a fixed map, selection or actor path', t => {
  const folder = makeTempDir('Existing UE Project ');
  t.after(() => removeDir(folder));
  const project = makeUnrealProject(folder, { name: 'Market' });
  const initial = fs.readFileSync(project);
  const moved = JSON.parse(JSON.stringify({ ...fixture, selection })
    .replaceAll('/Temp/Untitled_1.Untitled_1', '/Game/Maps/Market.Market')
    .replaceAll('Floor_0', 'Stage_19').replaceAll('InstancedFoliageActor_0', 'Plants_31'));
  const full = run({ ...moved, scope: 'all' }, folder).report;
  assert.equal(full.observations.length, 76);
  assert.ok(full.targets.every(row => row.actor.startsWith('/Game/Maps/Market.Market:')));
  const selected = run({ ...moved, scope: 'selected' }, folder).report;
  assert.deepEqual(selected.targets.map(row => row.actor), [moved.selection[0].refPath]);
  assert.equal(selected.totals.match, 9);
  assert.equal(run({ scope: 'selected', selection: [] }, folder).report.targets.length, 0);
  assert.deepEqual(fs.readdirSync(folder), [path.basename(project)]);
  assert.deepEqual(fs.readFileSync(project), initial);
});

function checkLayout(files, skill, base, name) {
  const text = Buffer.from(files[skill] || '', 'base64').toString();
  assert.ok(text.includes('name: ' + name + '\n') && text.includes('description:'), skill);
  assert.ok(text.includes('/' + entry), skill);
  assert.doesNotMatch(text, /OptLevelP1|Untitled_1|Saved\/Phase|tests\/optimize-level/);
  for (const ref of ['references/checks.md', 'references/evidence.md']) {
    assert.ok(text.includes(ref) && files[path.posix.join(path.posix.dirname(skill), ref)], skill + ' ' + ref);
  }
  const modules = new Set([entry]);
  for (const file of modules) {
    const dest = base + file;
    assert.ok(files[dest], dest);
    const code = Buffer.from(files[dest], 'base64').toString();
    assert.equal(code, read(file), dest);
    assert.doesNotMatch(code, /OptLevelP1|Untitled_1|Saved\/Phase|tests\/optimize-level/);
    for (const [, spec] of code.matchAll(/^(?:import|export)\s+[^;\n]*?\bfrom\s+['"]([^'"\n]+)['"]/gm)) {
      if (spec.startsWith('node:')) continue;
      assert.ok(spec.startsWith('.'), spec);
      modules.add(path.posix.join(path.posix.dirname(file), spec));
    }
  }
  assert.equal(modules.size, 10, skill);
}

test('3. Generated skills discover the entry and resolve every runtime import', () => {
  const files = snapshot(root, [...targets, 'unreal']).files;
  checkLayout(files, 'current/skills/optimize-level/SKILL.md', 'current/', 'optimize-level');
  checkLayout(files, 'current/.codex-build/skills/optimize-level/SKILL.md', 'current/', 'optimize-level');
  checkLayout(files, 'agy/skills/ecu-optimize-level/SKILL.md', 'agy/', 'ecu-optimize-level');
  const check = (set, base) => checkLayout(set, base + 'ecu-optimize-level/SKILL.md',
    base + 'ecu-unreal-standards/', 'ecu-optimize-level');
  check(files, 'Skills/ECU/');
  for (const id of portable) check(files, id + '/skills/');
  const native = snapshot(root, nativeTargets, nativeTargets).files;
  for (const id of nativeTargets) check(native, id + (isBundle(id) ? '/bundle/' : '/skills/'));
  const command = '| `/ecu:optimize-level [scope]` |';
  const guides = fs.readdirSync(path.join(root, 'docs')).map(d => 'docs/' + d + '/README.md');
  for (const file of ['README.md', ...guides.filter(f => fs.existsSync(path.join(root, f)))])
    assert.equal(read(file).split(command).length, 2, file);
  assert.ok(read('COMPATIBILITY.md').includes('[optimize-level](skills/optimize-level/SKILL.md)'));
  console.log('Verified ' + (4 + portable.length + nativeTargets.length) + ' layouts');
});
