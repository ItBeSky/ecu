import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { payload, snapshot } from '../cli/files.mjs';
import { targets, portable, nativeTargets, isBundle } from '../cli/targets.mjs';
import { makeTempDir, makeUnrealProject, removeDir } from './helpers.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const entry = 'scripts/optimize-level.mjs';
const adapter = 'scripts/lib/optimize-level/editor-session.mjs';
const { expected, selection, ...fixture } = JSON.parse(read('tests/fixtures/optimize-level.json'));

function run(input, cwd = root, flags = []) {
  const result = spawnSync(process.execPath, [path.join(root, entry), '--json', ...flags], {
    cwd,
    encoding: 'utf8',
    input: JSON.stringify(input),
  });
  assert.equal(result.status, 0, result.error?.message || result.stderr);
  return JSON.parse(result.stdout);
}

test('1. Functional parity with the recorded UE 5.9 observations for all 40 checks', () => {
  const { report, markdown } = run(fixture);
  assert.equal(Object.keys(report.coverage).length, 40);
  assert.equal(report.observations.length, 76);
  assert.deepEqual(report.totals, { match: 25, clear: 45, unknown: 0, 'n/a': 6 });
  assert.equal(
    report.groups.reduce((n, g) => n + g.findings.length, 0),
    23,
  );
  for (const { actor, component, checks } of expected) {
    const observations = report.observations.filter((o) => o.actor === actor && o.component === component);
    assert.deepEqual(
      observations.map((o) => [o.id, o.state, o.value]),
      checks,
      component,
    );
  }
  for (const id of Object.keys(report.coverage)) assert.ok(markdown.includes(id), id);
  assert.doesNotMatch(markdown, /tracked files were unchanged/);
});

test('2. Portable in an existing project without ECU files or a fixed map, selection or actor path', (t) => {
  const folder = makeTempDir('Existing UE Project ');
  t.after(() => removeDir(folder));
  const project = makeUnrealProject(folder, { name: 'Market' });
  const initial = fs.readFileSync(project);
  const moved = JSON.parse(
    JSON.stringify({ ...fixture, selection })
      .replaceAll('/Temp/Untitled_1.Untitled_1', '/Game/Maps/Market.Market')
      .replaceAll('Floor_0', 'Stage_19')
      .replaceAll('InstancedFoliageActor_0', 'Plants_31'),
  );
  const full = run({ ...moved, scope: 'all' }, folder).report;
  assert.equal(full.observations.length, 76);
  assert.ok(full.targets.every((row) => row.actor.startsWith('/Game/Maps/Market.Market:')));
  const selected = run({ ...moved, scope: 'selected' }, folder).report;
  assert.deepEqual(
    selected.targets.map((row) => row.actor),
    [moved.selection[0].refPath],
  );
  assert.equal(selected.totals.match, 9);
  assert.equal(run({ scope: 'selected', selection: [] }, folder).report.targets.length, 0);
  assert.deepEqual(fs.readdirSync(folder), [path.basename(project)]);
  assert.deepEqual(fs.readFileSync(project), initial);
});

const preview = (input, cwd) => run(input, cwd, ['--preview']);
const floor = expected[1].component;
const point = expected[3].component;
const plants = fixture.links[0].type;
const finding = (result, id, component) =>
  result.preview.findings.find((f) => f.id === id && (!component || f.component === component));

function properties(input, path) {
  return input.reads.find(([m, args]) => m === 'Object.GetProperties' && args.instance.refPath === path)[2];
}

test('Preview preserves Analyze and classifies all 40 rules without grouping away a target', () => {
  const normal = run(fixture);
  const result = preview(fixture);
  assert.equal(normal.preview, undefined);
  assert.ok(result.preview, 'Expected the read-only preview');
  assert.deepEqual(result.report, normal.report);
  assert.equal(result.status, normal.status);
  assert.ok(result.markdown.startsWith(normal.markdown));
  assert.match(result.markdown, /Read-only Preview/);
  assert.match(result.markdown, /Apply is unavailable/);
  const { readOnly, applyAvailable, rules, findings } = result.preview;
  assert.equal(readOnly, true);
  assert.equal(applyAvailable, false);
  assert.deepEqual(Object.keys(rules).sort(), Object.keys(normal.report.coverage).sort());
  const ids = (decision) =>
    Object.keys(rules)
      .filter((id) => rules[id].decision === decision)
      .sort();
  assert.deepEqual(ids('candidate'), ['L01', 'L03', 'SM09', 'SM17', 'SM19']);
  assert.deepEqual(ids('preview'), [
    'F02',
    'F03',
    'F05',
    'F07',
    'F09',
    'L02',
    'L05',
    'L06',
    'L08',
    'SM03',
    'SM07',
    'SM08',
    'SM14',
  ]);
  assert.equal(ids('report').length, 22);
  for (const [id, rule] of Object.entries(rules)) {
    assert.ok(rule.review.length > 10, id);
    assert.ok(result.markdown.includes(id + ' | ' + rule.decision), id);
  }
  const matches = normal.report.observations.filter((o) => o.state === 'match');
  assert.deepEqual(
    findings.map((f) => [f.id, f.actor, f.component, f.observed]),
    matches.map((o) => [o.id, o.actor, o.component, o.value]),
  );
  assert.deepEqual(
    findings.filter((f) => f.proposed !== null).map((f) => [f.id, f.component, f.proposed]),
    [
      ['SM17', floor, false],
      ['SM19', floor, false],
    ],
  );
  assert.equal(finding(result, 'SM19', floor).property, 'bReceivesDecals');
  assert.equal(finding(result, 'SM19', floor).groupSize, 2);
  assert.equal(finding(result, 'SM19', floor).package, null);
  assert.match(finding(result, 'SM19').requires, /movable/i);
  assert.equal(finding(result, 'F05').type, plants);
  assert.equal(finding(result, 'F05').instances, 1);
  assert.match(result.markdown, /loaded owners only/i);
});

test('Preview honors selection, category, partial and missing evidence without new requests or edits', (t) => {
  const folder = makeTempDir('Preview ');
  t.after(() => removeDir(folder));
  const project = makeUnrealProject(folder, { name: 'Market' });
  const initial = fs.readFileSync(project);
  const input = { ...fixture, scope: 'selected', selection, paint: {}, apply: true };
  const result = preview(input, folder);
  assert.equal(result.status, 'partial');
  assert.deepEqual(result.report, run(input).report);
  assert.equal(result.preview.findings.length, 9);
  assert.ok(result.preview.findings.every((f) => f.component === floor && f.groupSize === 1 && f.id !== 'SM11'));
  assert.ok(!result.markdown.includes(point));
  assert.deepEqual(preview({ scope: 'selected', selection: [] }).preview.findings, []);
  for (const scope of ['lighting', 'foliage', 'static meshes']) {
    const scoped = { ...fixture, scope };
    const report = run(scoped).report;
    const view = preview(scoped);
    assert.deepEqual(view.report, report);
    assert.equal(view.preview.findings.length, report.totals.match);
    assert.ok(view.preview.findings.every((f) => report.targets.some((t) => t.component === f.component)));
  }
  assert.deepEqual(preview({}), run({}));
  const denied = spawnSync(process.execPath, [path.join(root, entry), '--apply'], {
    cwd: folder,
    input: JSON.stringify(fixture),
    encoding: 'utf8',
  });
  assert.equal(denied.status, 1);
  assert.match(denied.stderr, /Usage/);
  assert.deepEqual(fs.readdirSync(folder), [path.basename(project)]);
  assert.deepEqual(fs.readFileSync(project), initial);
});

test('Preview gates typed suggestions on observed settings and exact target evidence', () => {
  const data = structuredClone(fixture);
  const mesh = properties(data, floor);
  const light = properties(data, point);
  const type = properties(data, plants);
  const nondefault = { bChannel0: false, bChannel1: true, bChannel2: false };
  Object.assign(mesh, {
    bCastShadowAsTwoSided: true,
    bRenderCustomDepth: true,
    bOverrideLightMapRes: true,
    lightingChannels: nondefault,
  });
  Object.assign(light, {
    mobility: 'Movable',
    lightingChannels: nondefault,
    lightFunctionMaterial: { refPath: '/Game/L.L' },
    iESTexture: { refPath: '/Game/I.I' },
  });
  const instance = properties(data, fixture.links[0].component);
  for (const record of [type, instance])
    Object.assign(record, {
      lightingChannels: nondefault,
      bCastShadowAsTwoSided: true,
      bOverrideLightMapRes: true,
    });
  const pairing = { channels: [true, false, false], pairingsReviewed: true };
  const previewContext = {
    [floor]: { ...pairing, package: '/Game/Maps/Market', customDepthUnused: true, resolution: 32, slot: 0 },
    [point]: {
      ...pairing,
      maxDrawDistance: 2500,
      maxDistanceFadeRange: 100,
      removeLightFunction: true,
      removeIES: true,
      brightnessReviewed: true,
      visible: true,
    },
    [plants]: {
      ...pairing,
      cullDistances: [800, 1000],
      cullingReviewed: true,
      disableShadows: true,
      viewsReviewed: true,
      disableTwoSided: true,
      backlightingReviewed: true,
      resolution: 16,
    },
  };
  const view = preview({ ...data, previewContext });
  const proposed = (id) =>
    finding(view, id, id.startsWith('SM') ? floor : id.startsWith('L') ? point : undefined).proposed;
  assert.equal(finding(view, 'SM19', floor).package, '/Game/Maps/Market');
  assert.equal(finding(view, 'SM19').package, null);
  assert.equal(proposed('SM09'), false);
  assert.equal(proposed('L01'), 2500);
  assert.equal(proposed('L03'), false);
  for (const id of ['SM03', 'L02', 'F03']) assert.deepEqual(proposed(id), pairing.channels);
  assert.equal(proposed('SM07'), false);
  assert.equal(proposed('SM08'), 32);
  assert.deepEqual(proposed('SM14'), {
    slot: 0,
    inherit: '/Engine/EngineMaterials/DefaultMaterial.DefaultMaterial',
  });
  assert.equal(proposed('L05'), 'unassigned');
  assert.equal(proposed('L06'), 'unassigned');
  assert.deepEqual(proposed('F02'), [800, 1000]);
  assert.equal(proposed('F05'), false);
  assert.equal(proposed('F07'), false);
  assert.equal(proposed('F09'), 16);
  assert.ok(view.preview.findings.filter((f) => f.decision === 'report').every((f) => f.proposed === null));
  assert.equal(finding(preview(data), 'L01').proposed, null);
  light.bVisible = false;
  const hidden = preview({ ...data, previewContext });
  assert.equal(finding(hidden, 'L08').proposed, true);
  assert.equal(finding(hidden, 'L03', point).proposed, null);
  light.bVisible = true;
  mesh.castShadow = light.castShadows = type.castShadow = instance.castShadow = false;
  previewContext[point].maxDistanceFadeRange = 2600;
  previewContext[floor].slot = 99;
  previewContext[plants].cullDistances = [1000, 800];
  const restricted = preview({
    ...data,
    previewContext,
    lightFilters: { castShadows: false },
    foliageFilters: { castShadow: false },
  });
  for (const id of ['SM09', 'SM14', 'L01', 'L03', 'F02', 'F05', 'F07'])
    assert.equal(finding(restricted, id, id.startsWith('SM') ? floor : undefined).proposed, null, id);
  instance.castShadow = true;
  delete mesh.overriddenLightMapRes;
  previewContext[point].maxDrawDistance = '3000';
  previewContext[plants].channels = [true, false, 0];
  const conflict = preview({ ...data, previewContext });
  assert.equal(conflict.status, 'partial');
  assert.equal(finding(conflict, 'F05'), undefined);
  assert.equal(finding(conflict, 'F07').proposed, null);
  assert.equal(finding(conflict, 'SM08').proposed, null);
  assert.equal(finding(conflict, 'L01').proposed, null);
  assert.equal(finding(conflict, 'F03').proposed, null);
});

function checkLayout(files, skill, base, name) {
  const text = Buffer.from(files[skill] || '', 'base64').toString();
  assert.ok(text.includes('name: ' + name + '\n') && text.includes('description:'), skill);
  assert.ok(text.includes('/' + entry), skill);
  assert.doesNotMatch(text, /OptLevelP1|Untitled_1|Saved\/Phase|tests\/optimize-level/);
  for (const ref of ['references/checks.md', 'references/evidence.md']) {
    assert.ok(text.includes(ref) && files[path.posix.join(path.posix.dirname(skill), ref)], skill + ' ' + ref);
  }
  assert.ok(text.includes('Keep Analyze as the read-only default'), skill);
  assert.ok(text.includes('/' + adapter), skill);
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
  assert.ok(text.includes('--preview'), skill);
  assert.ok(modules.has('scripts/lib/optimize-level/preview.mjs'), skill);
  assert.ok(!modules.has(adapter), 'Reporting must stay independent of the editor adapter');
  assert.equal(modules.size, 11, skill);
  assert.equal(Buffer.from(files[base + adapter] || '', 'base64').toString(), read(adapter), base + adapter);
}

test('3. Generated skills discover the entry and resolve every runtime import', () => {
  const files = snapshot(root, [...targets, 'unreal']).files;
  checkLayout(files, 'current/skills/optimize-level/SKILL.md', 'current/', 'optimize-level');
  checkLayout(files, 'current/.codex-build/skills/optimize-level/SKILL.md', 'current/', 'optimize-level');
  checkLayout(files, 'agy/skills/ecu-optimize-level/SKILL.md', 'agy/', 'ecu-optimize-level');
  const check = (set, base) =>
    checkLayout(set, base + 'ecu-optimize-level/SKILL.md', base + 'ecu-unreal-standards/', 'ecu-optimize-level');
  check(files, 'Skills/ECU/');
  for (const id of portable) check(files, id + '/skills/');
  const native = snapshot(root, nativeTargets, nativeTargets).files;
  for (const id of nativeTargets) check(native, id + (isBundle(id) ? '/bundle/' : '/skills/'));
  const command = '| `/ecu:optimize-level [scope]` |';
  const guides = fs.readdirSync(path.join(root, 'docs')).map((d) => 'docs/' + d + '/README.md');
  for (const file of ['README.md', ...guides.filter((f) => fs.existsSync(path.join(root, f)))])
    assert.equal(read(file).split(command).length, 2, file);
  assert.ok(read('COMPATIBILITY.md').includes('[optimize-level](skills/optimize-level/SKILL.md)'));
  const plugin = 'Plugins/ECUOptimizeLevel';
  const setup = read('docs/installation.md');
  assert.ok(read('README.md').includes('docs/installation.md#optional-level-edits-in-ue-59'));
  assert.ok(setup.includes('## Optional level edits in UE 5.9'));
  assert.ok(setup.includes(plugin));
  const descriptor = JSON.parse(read(plugin + '/ECUOptimizeLevel.uplugin'));
  assert.ok(descriptor.Modules.length && descriptor.Modules.every((module) => module.Type === 'Editor'));
  assert.ok(!payload(root, true).some((file) => file.startsWith(plugin + '/')));
  for (const id of ['SM19', 'SM09', 'SM17', 'L01', 'L03']) assert.ok(setup.includes(id), id);
  console.log('Verified ' + (4 + portable.length + nativeTargets.length) + ' layouts');
});
