import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { antigravityFiles } from '../scripts/lib/targets/antigravity.mjs';
import { codexBuild } from '../scripts/lib/targets/codex.mjs';
import { convertSkill, sourceAgents, sourceSkills } from '../scripts/lib/targets/common.mjs';
import { portableFiles } from '../scripts/lib/targets/portable.mjs';
import { claudeText } from '../scripts/lib/targets/text.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (name) => fs.readFileSync(root + name, 'utf8');
const skill = (name) => read(`skills/${name}/SKILL.md`);

function* verificationReports(names = ['test', 'review']) {
  const ctx = { skills: sourceSkills(root), agents: sourceAgents(root) };
  for (const name of names) {
    const source = skill(name);
    yield [name, source];
    yield ['claude ' + name, claudeText(source)];
    for (const client of ['codex', 'antigravity', 'portable']) {
      yield [client + ' ' + name, convertSkill(root, name, client, ctx).text];
    }
  }
}

test('verification reporting labels fresh executions and identifies the exact tests', () => {
  for (const [label, text] of verificationReports()) {
    assert.match(text, /full test paths?.*result.*evidence source/i, label);
    assert.match(text, /\*\*Fresh\*\*.*executed (?:in )?this run/i, label);
  }
});

test('verification reporting attributes reused successes without counting another execution', () => {
  for (const [label, text] of verificationReports()) {
    assert.match(text, /\*\*Reused\*\*.*original (?:run|report).*scope/i, label);
    assert.match(text, /reused (?:results|checks).*zero new executions/i, label);
  }
});

test('verification reporting prevents a reused pass from hiding failures or missing checks', () => {
  for (const [label, text] of verificationReports()) {
    assert.match(text, /never reuse a pass.*changed binaries.*partial suite.*fresh run/i, label);
    assert.match(text, /confirmed failures.*name .*missing checks?/i, label);
  }
});

test('review consolidation keeps the strongest supported finding intact in either order', () => {
  for (const [label, text] of verificationReports(['review'])) {
    assert.match(text, /once.*highest supported severity.*order/i, label);
    assert.match(text, /evidence, impact and (?:proposed )?fix together/i, label);
    assert.match(text, /MEDIUM and HIGH.*one HIGH.*FScopedTransaction.*Modify\(\)/, label);
  }
});

test('review consolidation keeps independent defects on the same line separate', () => {
  for (const [label, text] of verificationReports(['review'])) {
    assert.match(text, /only (?:if|when).*location.*root cause.*affected behavior.*match/i, label);
    assert.match(text, /same line.*separate/i, label);
    assert.match(text, /off-thread.*separate/i, label);
  }
});

test('review consolidation preserves disputes and limits verdicts to supported findings', () => {
  for (const [label, text] of verificationReports(['review'])) {
    assert.match(text, /conflict.*both claims.*unverified/i, label);
    assert.match(text, /verdict.*only on supported findings/i, label);
    assert.match(text, /CRITICAL.*unverified.*\*\*WARN\*\*/, label);
    assert.match(text, /\*\*APPROVE\*\* \(no CRITICAL or HIGH\).*\*\*WARN\*\* \(HIGH remain\).*\*\*BLOCK\*\* \(CRITICAL remain\)/, label);
  }
});

const references = 'unreal-standards/references/';
const interactions = (text) => text.split('## Gameplay interactions (ECU)')[1]?.split('\n## ')[0] ?? '';

function checkInteractionRoute(name, instruction) {
  const guide = references + 'build-and-test.md';
  const source = interactions(read('skills/' + guide));
  for (const [client, files, prefix, base] of [
    ['claude', [], 'skills/', '${CLAUDE_PLUGIN_ROOT}/skills/'],
    ['codex', codexBuild(root), '.codex-build/skills/', '<ecu>/.codex-build/skills/'],
    ['antigravity', antigravityFiles(root), 'skills/ecu-', '<ecu>/skills/ecu-'],
    ['portable', portableFiles(root), 'skills/ecu-', '<skills>/ecu-'],
  ]) {
    const output = new Map(files.map(({ path, content }) => [path, content]));
    const get = (path) => (client === 'claude' ? claudeText(read(prefix + path)) : output.get(prefix + path));
    const label = client + ' ' + name;
    const route = get(name + '/SKILL.md').split('\n').find((line) => line.includes('**Gameplay interactions'));
    assert.ok(route?.includes(base + guide), label);
    assert.match(route, instruction, label);
    assert.equal(interactions(get(guide)), source, label);
  }
}

test('gameplay interactions identify the owner and commit point for each state change', () => {
  const guide = interactions(read('skills/' + references + 'build-and-test.md'));
  assert.match(guide, /each.*state.*owner.*commit/i);
  assert.match(guide, /request.*predict.*display/i);
  assert.match(guide, /missing.*competing writers/i);
  assert.match(guide, /depends on/i);
  checkInteractionRoute('plan', /owner.*commit.*planner/i);
});

test('gameplay interactions resolve competing events from project rules and flag unknown ties', () => {
  const guide = interactions(read('skills/' + references + 'build-and-test.md'));
  assert.match(guide, /both orders.*same tick/i);
  assert.match(guide, /cancel.*before.*after.*commit/i);
  assert.match(guide, /project.*rule.*unresolved.*callback order/i);
  assert.match(guide, /same tick.*both.*orders.*1 charge.*0 pulses/i);
  checkInteractionRoute('review', /competing events.*unresolved.*supplied.*stop before/i);
});

test('gameplay interactions specify repeatable success, failure and interaction evidence', () => {
  const guide = interactions(read('skills/' + references + 'build-and-test.md'));
  assert.match(guide, /reset.*each case.*1 charge.*0 pulses/i);
  assert.match(guide, /success.*release.*10.*0 charges.*1 pulse/i);
  assert.match(guide, /failure.*cancel.*9.*release.*10.*1 charge.*0 pulses/i);
  assert.match(guide, /interaction.*cancel.*release.*same tick/i);
  assert.match(guide, /expected.*observed.*evidence.*unverified/i);
  checkInteractionRoute('test', /design.*stop before.*discovery.*execution.*requested suite/i);
});

const visualSection = (text) => text.split('## Multi-frame visual verification')[1]?.split('\n## ')[0] ?? '';

test('multi-frame evidence matches the subject, view and event across rendered sequences', () => {
  const section = visualSection(read('skills/' + references + 'build-and-test.md'));
  assert.match(section, /single frame.*static/i);
  assert.match(section, /rendered frames.*before.*during.*after/i);
  assert.match(section, /frame IDs or timestamps.*gaps/i);
  assert.match(section, /subject.*camera.*reference/i);
  assert.match(section, /baseline.*candidate.*event.*resolution.*quality/i);
  assert.match(section, /controls differ.*sampling.*inconclusive/i);
  assert.match(section, /capture.*outside.*timing/i);
});

test('multi-frame evidence limits conclusions to the observed interval and existing permissions', () => {
  const section = visualSection(read('skills/' + references + 'build-and-test.md'));
  assert.match(section, /supplied.*only.*no.*discovery.*capture/i);
  assert.match(section, /live work.*authorized.*no permission/i);
  assert.match(section, /blank.*wrong.*unverified/i);
  assert.match(section, /headless.*cannot.*appearance/i);
  assert.match(section, /expected.*observed.*frame/i);
  assert.match(section, /not reproduced.*interval.*fixed/i);
  assert.match(section, /existing.*sequence.*stop/i);
});

test('multi-frame evidence reaches the test workflow and four visual guides on every client', () => {
  const guides = ['rendering-lighting', 'gameplay-animation', 'niagara', 'sequencer'];
  const source = visualSection(read('skills/' + references + 'build-and-test.md'));
  assert.ok(source.trim());
  for (const [client, files, prefix] of [
    ['claude', [], 'skills/'],
    ['codex', codexBuild(root), '.codex-build/skills/'],
    ['antigravity', antigravityFiles(root), 'skills/ecu-'],
    ['portable', portableFiles(root), 'skills/ecu-'],
  ]) {
    const output = new Map(files.map(({ path, content }) => [path, content]));
    const get = (path) => (client === 'claude' ? claudeText(read(prefix + path)) : output.get(prefix + path));
    assert.equal(visualSection(get(references + 'build-and-test.md')), source, client);
    const workflow = get('test/SKILL.md');
    assert.match(workflow, /Multi-frame visual verification.*build-and-test\.md/i, client);
    assert.match(workflow, /visual evidence alone.*stop before.*discovery.*execution/i, client);
    for (const guide of guides) {
      const text = get(references + guide + '.md');
      const label = `${client} ${guide}`;
      assert.ok(text.includes('build-and-test.md#multi-frame-visual-verification'), label);
      if (guide !== 'niagara') assert.match(text, /supplied (?:records|evidence) only/i, label);
    }
  }
});

test('milestone handoff records progress and evidence in the existing plan', () => {
  for (const [label, text] of verificationReports(['plan'])) {
    assert.match(text, /multi-stage.*lead.*one .*milestone handoff.*same plan/i, label);
    assert.match(text, /each milestone.*blocked.*session/i, label);
    assert.match(text, /completed.*files.*results.*evidence/i, label);
    assert.match(text, /decisions.*why.*remaining.*blockers/i, label);
    assert.match(text, /next.*approved.*stop condition/i, label);
    assert.match(text, /read back.*plan path/i, label);
  }
});

test('milestone handoff resumes only the requested work and checks stale evidence', () => {
  for (const [label, text] of verificationReports(['plan'])) {
    assert.match(text, /asked to resume.*named plan.*in place/i, label);
    assert.match(text, /missing or ambiguous.*stop.*ask/i, label);
    assert.match(text, /project.*scope.*revision.*local edits/i, label);
    assert.match(text, /stale.*unverified/i, label);
    assert.match(text, /never.*approval.*commands/i, label);
    assert.match(text, /read-only.*do not write/i, label);
    assert.match(text, /return the plan to the caller.*caller.*milestone/i, label);
  }
});

test('milestone handoff uses each client’s dated plan and preserves separate build recovery', () => {
  for (const [label, text] of verificationReports(['plan', 'build'])) {
    const client = label.split(' ')[0];
    const dir = ['codex', 'antigravity', 'portable'].includes(client) ? '.agents' : '.claude';
    const plans = `<projectDir>/${dir}/plans/`;
    if (label.endsWith('plan')) {
      assert.ok(text.includes(plans + '<yyyy-mm-dd>-<short-name>.md'), label);
      assert.match(text, /reserve .*ecu-handoff\.md.*full builds/i, label);
      assert.ok(!text.includes(plans + 'ecu-handoff.md'), label);
    } else {
      assert.ok(text.includes(plans + 'ecu-handoff.md'), label);
      assert.match(text, /--status.*ID and digest/i, label);
    }
  }
});

test('review ownership requires a distinct reviewer and evidence for the current revision', () => {
  for (const [label, text] of verificationReports(['review'])) {
    assert.match(text, /original requirements.*acceptance checks/i, label);
    assert.match(text, /\*\*Independent\*\* only.*separate reviewer.*did not author.*inspected.*current/i, label);
    assert.match(text, /name the reviewer.*revision.*evidence/i, label);
    assert.match(text, /after fixes.*review.*again/i, label);
  }
});

test('review ownership keeps self-review and missing evidence distinct from independent review', () => {
  for (const [label, text] of verificationReports(['review'])) {
    assert.match(text, /\*\*Self-review\*\*.*same agent.*separate pass/i, label);
    assert.match(text, /\*\*Unverified\*\*.*missing.*evidence/i, label);
    assert.match(text, /neither.*satisfies.*independent review/i, label);
    assert.match(text, /requirement blocked.*APPROVE/i, label);
    assert.match(text, /review mode.*separate.*verdict/i, label);
  }
});

test('review ownership assigns exact test files even when a skill delegates without a plan', () => {
  const callers = sourceSkills(root).filter((name) => skill(name).includes('ecu:ue-test-writer'));
  assert.ok(callers.includes('add-editor-tab') && callers.includes('fix-bug'));
  for (const name of callers) {
    // Generated clients also mention the role in setup notes. Count only actual assignments.
    const expected = skill(name).match(/ecu:ue-test-writer/g).length;
    for (const [label, text] of verificationReports([name])) {
      const assignments = text.match(/give `(?:ecu:)?ue[-_]test[-_]writer` .*exact test file paths.*alone may edit/gi);
      assert.equal(assignments?.length ?? 0, expected, label);
    }
  }
});

test('review ownership preserves file boundaries and reporting across client roles', () => {
  for (const [label, text] of verificationReports(['plan'])) {
    assert.match(text, /one owner per file.*exclusions.*acceptance checks/i, label);
    assert.match(text, /resolve.*overlap.*before.*edit/i, label);
    assert.match(text, /lead.*check.*diff.*evidence/i, label);
  }
  for (const [label, text] of verificationReports(['build'])) {
    assert.match(text, /files the resolver owns.*excluded paths.*build check/i, label);
    assert.match(text, /lead checks.*diff.*rebuild/i, label);
  }
  const roles = ['ue-test-writer', 'ue-build-resolver', 'ue-cpp-reviewer'];
  const claude = roles.map((role) => {
    const path = `agents/${role}.md`;
    return { path, content: claudeText(read(path)) };
  });
  for (const [client, files, prefix] of [
    ['claude', claude, 'agents/'],
    ['codex', codexBuild(root), '.codex-build/agents/'],
    ['antigravity', antigravityFiles(root), 'agents/'],
    ['portable', portableFiles(root), 'skills/ecu-unreal-standards/agents/'],
  ]) {
    const output = new Map(files.map(({ path, content }) => [path, content]));
    for (const role of roles) {
      const label = `${client} ${role}`;
      const text = output.get(`${prefix}${role}.md`);
      assert.ok(text, label);
      if (client === 'codex') {
        const agent = output.get(`.codex-build/codex-agents/${role.replaceAll('-', '_')}.toml`);
        assert.ok(agent?.includes(text.trim()), label);
      }
      if (role === 'ue-cpp-reviewer') {
        assert.match(text, /do not edit files/i, label);
        assert.match(text, /reviewer.*revision.*evidence/i, label);
        assert.match(text, /self-review.*never.*independent/i, label);
      } else {
        assert.match(text, /edit only.*assigned.*files/i, label);
        assert.match(text, /missing or overlapping.*stop before editing/i, label);
        assert.match(text, /report.*changed files.*evidence.*gaps/i, label);
      }
    }
  }
});
