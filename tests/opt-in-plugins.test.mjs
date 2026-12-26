import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { auditDiscovery } from '../quality/discovery.mjs';
import { claudeText, convertText, parseFrontmatter } from '../scripts/lib/targets/text.mjs';

const read = (file) => readFileSync(new URL('../skills/' + file, import.meta.url), 'utf8');
const reference = 'unreal-standards/references/opt-in-plugins.md';

test('Claude maps rollback to Mover before review arguments are written', () => {
  const { data } = parseFrontmatter(read('review/SKILL.md'));
  const hint = data.when_to_use ?? '';
  assert.match(hint, /opt-in.*Mutable.*compil.*streaming/i);
  assert.match(hint, /Mover.*prediction.*rollback/i);
  assert.doesNotMatch(hint, /rollback\s*\(Mutable\)|Mutable\s*\(rollback\)/i);
});

test('only Claude lists the rollback pairing before review selection', () => {
  const { catalogs } = auditDiscovery({ term: 'rollback' });
  for (const [client, catalog] of Object.entries(catalogs)) {
    const review = catalog.withDescriptions.find(({ file }) => /^(ecu-)?review\/SKILL\.md$/.test(file));
    if (client === 'claude') assert.match(review?.description ?? '', /Mutable.*Mover.*rollback/i);
    else assert.equal(review, undefined, client);
  }
});

test('Codex can read the opt-in guide by package only after checking the target', () => {
  const review = convertText(read('review/SKILL.md'), {
    harness: 'codex', file: 'skills/review/SKILL.md', skills: ['unreal-standards'],
  });
  const route = review.split(/\r?\n\r?\n/).find((p) => p.includes(reference));
  assert.match(route, /Enabled.*true.*Only then read.*without paths.*skills\.read.*package `unreal-standards`.*`references\/opt-in-plugins\.md`/);
  assert.match(route, /unavailable.*stop before.*discovery/i);
});

test('Claude requests existing records without directing new captures', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /existing records only.*never recommend.*captures.*logging/i);
});

test('Claude counts eligible features separately from parent references and excluded companions', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /count only.*requested features.*qualifying opt-ins.*parent.*excluded companion/i);
});

test('Claude preserves direct and parent opt-in paths in summaries', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /rows and summaries.*separate direct .*\.uproject.*from .*active parent .*\.uplugin/i);
});

test('Claude limits a disabled parent path to its declared references', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /disabled parent.*only for .*listed.*\.uplugin.*unlisted.*separate/i);
});

test('Claude keeps compile completion unknown when only the queue record exists', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /Mutable.*queued compile without a result.*completion unknown.*summaries/i);
});

test('Claude keeps camera issue status unknown without follow-up evidence', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /GameplayCameras row.*without follow-up evidence.*issue status unknown/i);
});

test('Claude keeps companion maturity and disabled parent references distinct from child state', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /MutableAgentSkills.*Experimental.*even without.*opt-in/i);
  assert.match(report, /disabled parent.*reference path.*child.*unknown/i);
  assert.match(report, /never infer.*child.*inactive.*issue.*unaddressed/i);
  assert.match(report, /excluded target.*no qualifying opt-in.*runtime enablement unknown.*unchanged.*summary/i);
});

test('Claude retains backend and budget evidence even in a short sign-off checklist', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /checklist.*streaming.*budget.*standalone.*non-networked/i);
  assert.match(report, /only.*logged.*no qualifying opt-in.*runtime/i);
  assert.match(report, /compilation.*streaming budget under Mutable\. .*rollback under Mover only.*headings.*summaries/i);
  assert.match(report, /peak memory with its memory budget.*LOD streaming time with its time budget/i);
});

test('Claude pairs the handler result with known action bypasses even in short checklists', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /short checklist.*action injection.*handler.*only.*handler ran/i);
  assert.match(report, /action injection.*key mapping.*window focus.*viewport.*CommonUI.*known bypasses/i);
  assert.match(report, /menu dispatch.*other PIE processes.*physical devices.*independent evidence/i);
  assert.match(report, /other PIE processes.*unreachable/i);
});

test('Claude includes physical-device coverage in the InputToolset row even without a device question', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /InputToolset row.*always mark physical devices.*gamepads.*unverified without independent evidence/i);
});

test('Claude cannot classify the logged player as unaffected from a camera transition alone', () => {
  const report = claudeText(read(reference)).split('\n## Report by target')[1];
  assert.match(report, /GameplayCameras row.*transition.*alone.*cannot.*player.*unaffected/i);
});

test('a camera log proves neither blend success nor the status of a reported issue', () => {
  const row = read(reference).split('\n').find((line) => line.startsWith('| GameplayCameras'));
  assert.doesNotMatch(row, /successful blend/i);
  assert.match(row, /log.*blend result.*issue status.*unknown/i);
});

test('Claude plugin reports separate maturity, readiness and absent evidence without changing other clients', () => {
  const source = read(reference);
  const [shared, report] = claudeText(source).split('\n## Report by target');
  assert.ok(report, 'missing Claude reporting instructions');
  assert.match(report, /each.*plugin.*Production.*Experimental.*readiness/i);
  assert.match(report, /missing.*disabled.*settings/i);
  assert.match(report, /logged transition.*success.*missing.*unknown/i);
  for (const harness of ['codex', 'antigravity', 'portable']) {
    for (const text of [source, claudeText(source)]) {
      assert.equal(convertText(text, { harness, file: 'skills/' + reference, skills: ['unreal-standards'] }), shared, harness);
    }
  }
});

test('plugin sign-off checks explicit target opt-ins before reading advice or starting source review', () => {
  const { data, body } = parseFrontmatter(read('review/SKILL.md'));
  assert.match(data.description, /plugin opt-ins.*maturity/i);
  const route = body.split('For C++ review')[0].split(/\r?\n\r?\n/).find((p) => p.includes(reference));
  assert.ok(route, 'missing conditional plugin review');
  for (const name of ['Mutable', 'Mover', 'GameplayCameras', 'UnrealCanvas', 'InputToolset']) {
    assert.ok(route.includes(name), name);
  }
  assert.match(route, /target.*\.uproject.*active.*\.uplugin.*Enabled.*true.*read/i);
  assert.match(route, /skip.*defaults.*headers/i);
  assert.match(route, /stop before.*discovery.*changes/i);
});

test('UE 5.9 maturity and runtime evidence stay separate for opted-in features', () => {
  const guide = read(reference);
  assert.match(guide, /Mutable.*production.*UCustomizableObject.*completion.*streaming.*budget/i);
  assert.match(guide, /MutableAgentSkills.*separate.*Experimental/i);
  assert.match(guide, /Mover.*Experimental.*Standalone.*network.*rollback/i);
  assert.match(guide, /GameplayCameras.*Experimental.*split.screen.*respawn.*rig.*occlusion/i);
  assert.match(guide, /UnrealCanvas.*Experimental.*UUnrealCanvasSpatialAnnotationToolset.*MCP.*Assistant/);
  assert.match(guide, /PreservesState/);
});

test('simulated input has a descriptor gate and cannot certify UI, remote clients or hardware', () => {
  const row = read('unreal-standards/references/enhanced-input.md').split('\n').find((s) => s.includes('ApplyInput'));
  assert.match(row, /explicit.*InputToolset.*ApplyInput/);
  assert.ok(row.includes(reference));
  assert.match(read(reference), /InputToolset.*Experimental.*action.*mapping.*CommonUI.*process.*physical/i);
});
