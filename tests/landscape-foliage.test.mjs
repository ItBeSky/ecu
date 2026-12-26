import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { convertSkill } from '../scripts/lib/targets/common.mjs';
import { claudeText, convertText, parseFrontmatter } from '../scripts/lib/targets/text.mjs';

const read = (file) => readFileSync(new URL('../skills/' + file, import.meta.url), 'utf8');
const guide = () => read('unreal-standards/references/landscape-foliage.md');

test('Claude lists a name-only fix-bug call for supplied Landscape records before invocation', () => {
  const { data } = parseFrontmatter(claudeText(read('fix-bug/SKILL.md')));
  assert.match(data.when_to_use, /Landscape.*RVT.*foliage.*Groom.*\{"skill":"ecu:fix-bug"\}.*omit args/i);
  assert.ok(data.description.length + data.when_to_use.length < 1536);
  const root = fileURLToPath(new URL('..', import.meta.url));
  for (const harness of ['codex', 'antigravity', 'portable']) {
    const ctx = { skills: ['fix-bug', 'unreal-standards'], agents: [] };
    const { text } = convertSkill(root, 'fix-bug', harness, ctx);
    assert.doesNotMatch(text, /when_to_use|omit args/i);
    assert.equal(parseFrontmatter(text).data.description, data.description);
    assert.ok(text.includes(data['argument-hint']));
  }
});

test('Claude limits results to check-specific choices and keeps unknowns in separate fields', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  assert.match(report, /\| Check \| Result .*\| Unknown unless/i);
  assert.match(report, /result.*only.*listed.*no.*names.*explanations/i);
  assert.match(report, /\| Grass key \| present or skip entry \|.*rename.*stale/i);
  assert.match(report, /\| Placement.*\| manual or PCG-managed.*\|.*mesh name.*duplication/i);
  assert.doesNotMatch(report, /FT_Rush|OldTufts|BraidFit|RVT_Dust/);
});

test('Claude separates sampler identity from coverage and missing supply records', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  const cases = report.split('\n').filter(line => line.startsWith('| P |'))
    .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
  assert.deepEqual(cases, [
    ['P', 'outside', 'P', 'same asset'],
    ['P', 'inside', 'Q', 'different asset'],
  ]);
  assert.match(report, /\| Sampler identity.*effective sampler.*output asset.*\| same asset or different asset/i);
  assert.match(report, /\| Sampled asset.*writer.*volume.*\|.*unknown/i);
  assert.doesNotMatch(report, /\| RVT producer \| matches or differs|\| Effective sampler \| matches or differs/);
});

test('Claude separates placement provenance, duplication evidence and graph effects', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  assert.match(report, /manual.*PCG-managed.*same mesh.*intentional.*duplicate/i);
  assert.match(report, /transforms.*intended layout/i);
  assert.match(report, /managed resources.*graph.*target.*actors/i);
  assert.match(report, /regeneration.*unknown.*graph.*before.and.after/i);
});

test('Claude requests placement and paint records without assigning names or inferring effects', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  assert.match(report, /Existing evidence needed.*copy only.*record labels.*verbatim/i);
  assert.match(report, /^- Placement per instance — placement history, mesh assignments, transforms and intended layout, graph targets and matched before-and-after records$/m);
  assert.match(report, /^- Composite paint — per-edit-layer contributions to the paint target$/m);
});

test('Claude cites checks for a proposed fix without a second verdict in the evidence request', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  assert.match(report, /For proposed fixes.*only .*—.*Existing evidence needed.*cite.*check.*Result/i);
});

test('Claude keeps missing ground, wind and hair requests in their own checks when fixes are rejected', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  const requests = report.split('\n').find(line => /Existing evidence needed.*missing.*even.*verdict/i.test(line));
  assert.ok(requests, 'Missing inputs still require evidence requests in the diagnostic rows');
  assert.match(requests, /writer and volume.*pivot textures and UVs/i);
  assert.match(requests, /active hair LOD.*representation.*resources.*visibility.*reported frame/i);
});

test('Claude starts with the evidence table and evaluates proposed fixes as bounded rows', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  assert.match(report, /first line.*\n+\| Check \| Observed \| Result \| Unknown \| Existing evidence needed \|/i);
  assert.match(report, /last row.*no.*summary/i);
  assert.match(report, /\| Proposed fix.*\| supported or unsupported.*check.*\|.*effects/i);
  assert.doesNotMatch(report, /add .*column/i);
});

test('Claude distinguishes its own fix-bug arguments from the original Landscape observations', () => {
  const file = 'skills/fix-bug/SKILL.md';
  const entry = read('fix-bug/SKILL.md');
  for (const text of [entry, claudeText(entry)]) {
    const [before, after] = text.split('Bug: `$ARGUMENTS`');
    assert.match(before, /For Landscape.*RVT.*foliage.*Groom.*arguments you generated/i);
    assert.match(before, /after reading.*guide.*quote.*original.*verbatim/i);
    assert.match(before, /missing records.*absence/i);
    assert.match(after, /references\/landscape-foliage\.md/);
    for (const harness of ['codex', 'antigravity', 'portable']) {
      const converted = convertText(text, { harness, file, skills: ['unreal-standards'] });
      assert.match(converted, /# Fix a bug\n\nBug: the text given after the skill name/);
    }
  }
});

test('Claude reports the working Landscape control and limits claims about placement history', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  assert.ok(report);
  assert.match(report, /working.*affected.*final weight.*volume.*sampler/i);
  assert.match(report, /skip.*entry.*rename.*stale/i);
  assert.match(report, /placement.*duplication/i);
  assert.match(report, /Unknown unless independently recorded[^#]*Grass key.*total.*count/i);
  assert.match(report, /Unknown unless independently recorded[^#]*Placement.*PCG.*regeneration/i);
  assert.match(report, /single.*frame.*cannot.*cause/i);
});

test('Claude checks observations against the original report before naming meshes or claiming absence', () => {
  const report = claudeText(guide()).split('## Report the comparison')[1];
  assert.match(report, /observed.*original.*records.*paraphrase/i);
  assert.match(report, /skip.*existing grass.*unknown.*(?:observation|inventory)/i);
  assert.match(report, /shared mesh.*name unknown/i);
  assert.match(report, /Foliage Type.*only.*placement/i);
});

test('Claude Landscape reporting leaves other clients on the shared guide', () => {
  const file = 'skills/unreal-standards/references/landscape-foliage.md';
  const shared = guide().split('\n## Report the comparison')[0];
  for (const harness of ['codex', 'antigravity', 'portable']) {
    for (const source of [guide(), claudeText(guide())]) {
      assert.equal(convertText(source, { harness, file, skills: ['unreal-standards'] }), shared, harness);
    }
  }
});

test('Landscape and Groom asset diagnosis precedes material, PCG and execution paths', () => {
  assert.match(read('fix-bug/SKILL.md'), /^description:.*Landscape.*RVT.*foliage.*Groom/m);
  for (const name of ['fix-bug', 'editor-script', 'profile']) {
    const entry = read(name + '/SKILL.md');
    const route = entry.split('\n\n').find((p) => p.includes('/references/landscape-foliage.md'));
    assert.ok(route && entry.indexOf(route) < entry.indexOf('/references/materials.md'), name);
    assert.ok(entry.indexOf(route) < entry.indexOf('/references/pcg.md'), name);
    assert.match(route, /asset diagnosis.*supplied records only.*stop before.*discovery/i);
    assert.match(route, /unavailable.*stop/i);
    if (name === 'profile') assert.match(route, /measured.*cost/i);
  }
});

test('RVT coverage cannot select a different sampler or establish an unrecorded writer', () => {
  const text = guide();
  assert.match(text, /edit layer.*paint.*Layer Info.*final weight/i);
  assert.match(text, /producer.*output.*volume.*bounds.*sampler/i);
  assert.match(text, /outside.*does not.*switch/i);
  assert.match(text, /missing.*writer.*unknown/i);
});

test('grass eligibility, placement ownership and wind settings need independent evidence', () => {
  const text = guide();
  assert.match(text, /Grass Output.*name.*grass type.*post-load/i);
  assert.match(text, /game world.*missing.*skip.*rename/i);
  assert.match(text, /manual.*Foliage Type.*PCG.*managed/i);
  assert.match(text, /Pivot Painter.*UV.*texture.*WPO/i);
  assert.match(text, /WorldPositionOffsetDisableDistance.*zero.*no distance/i);
});

test('Groom root compatibility does not predict the selected hair geometry or visible result', () => {
  const text = guide();
  assert.match(text, /name.*alone.*reject/i);
  assert.match(text, /simulation root.*LOD count.*attached.*mismatch.*reject/i);
  assert.match(text, /skeletal.*Groom.*LOD.*separate/i);
  assert.match(text, /active.*group.*cards.*resources.*frame/i);
  assert.match(text, /never.*repaint.*regenerate.*reimport.*reinstall/i);
});
