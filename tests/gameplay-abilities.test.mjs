import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { skillFiles, sourceAgents, sourceSkills } from '../scripts/lib/targets/common.mjs';
import { claudeText, parseFrontmatter } from '../scripts/lib/targets/text.mjs';

const read = (file) => readFileSync(new URL('../skills/' + file, import.meta.url), 'utf8');
const guide = (name) => read('unreal-standards/references/' + name + '.md');
const abilities = () => guide('gameplay-abilities');

const heading = 'Abilities, equipment and synergies (ECU)';
const shared = (text) => text.split('## ' + heading + '\n')[1]?.split('\n## ')[0] ?? '';

function scenario(title) {
  const section = shared(abilities()).split('### ' + title + '\n')[1]?.split('\n### ')[0];
  assert.ok(section, 'Missing ability guidance for ' + title);
  return section;
}

function* abilityClients() {
  yield ['${CLAUDE_PLUGIN_ROOT}/skills/', (path) => claudeText(read(path))];
  const root = fileURLToPath(new URL('../', import.meta.url));
  const ctx = { skills: sourceSkills(root), agents: sourceAgents(root) };
  for (const [client, base] of [
    ['codex', '<ecu>/.codex-build/skills/'],
    ['antigravity', '<ecu>/skills/ecu-'],
    ['portable', '<skills>/ecu-'],
  ]) {
    const files = new Map(skillFiles(root, client, ctx).map(({ path, content }) => [path, content]));
    const prefix = base.replace('<ecu>/', '').replace('<skills>/', 'skills/');
    yield [base, (path) => files.get(prefix + path)];
  }
}

test('equipment removal preserves independent grants in GAS and custom ability systems', () => {
  const text = scenario('Equipment grants');
  assert.match(text, /item instance.*slot.*source.*grant/i);
  assert.match(text, /equip.*unequip.*re-equip/i);
  assert.match(text, /only.*contribution.*independent/i);
  assert.match(text, /pending.*removal.*active/i);
  const ref = 'unreal-standards/references/gameplay-abilities.md';
  for (const [base, get] of abilityClients()) {
    assert.equal(shared(get(ref)), shared(abilities()), base);
    for (const name of ['trace-ability', 'plan', 'review', 'test']) {
      const entry = get(name + '/SKILL.md').split('\nFilter:')[0];
      const route = entry.split('\n').find((line) => line.includes(heading));
      assert.ok(route?.includes(base + ref), base + name);
      if (name !== 'plan') assert.match(route, /supplied.*only.*stop before.*discovery/i);
    }
    const trace = get('trace-ability/SKILL.md');
    assert.match(trace, /description:.*equipment.*custom/i, base);
    assert.match(shared(get(ref)), /custom.*project.*identifiers.*skip.*GAS/i, base);
  }
});

test('buff and debuff stacking distinguishes refresh, caps and source expiry', () => {
  const text = scenario('Buff and debuff stacking');
  assert.match(text, /same source.*second source.*target/i);
  assert.match(text, /cap.*overflow.*refresh/i);
  assert.match(text, /expire.*remaining.*magnitude/i);
  assert.match(text, /count alone cannot/i);
});

test('set bonuses cross the eligibility threshold in both directions without duplicate grants', () => {
  const text = scenario('Set bonuses');
  assert.match(text, /eligible.*duplicate.*slot/i);
  assert.match(text, /1 → 2 → 3 → 2 → 1/);
  assert.match(text, /0 → 1 → 1 → 1 → 0/);
  assert.match(text, /independent.*bonus/i);
});

test('status conflicts distinguish rejection, suppression and removal in both orders', () => {
  const text = scenario('Status interactions');
  assert.match(text, /alone.*both orders.*tie/i);
  assert.match(text, /reject.*suppress.*remov/i);
  assert.match(text, /ends.*resum/i);
  assert.match(text, /unknown|unresolved/i);
});

test('effect chains require causal links and a bounded stopping condition', () => {
  const text = scenario('Effect chains');
  assert.match(text, /root event.*parent.*source.*target/i);
  assert.match(text, /A → B → A.*guard/i);
  assert.match(text, /bound.*stop/i);
  assert.match(text, /truncated.*cannot.*infinite/i);
});

test('ability cancellation separates payment, refund and cooldown before and after commit', () => {
  const text = scenario('Costs and cooldowns');
  assert.match(text, /success.*reject.*cancel.*before.*after.*commit/i);
  assert.match(text, /debit.*refund.*balance/i);
  assert.match(text, /cooldown.*start.*expir.*eligib/i);
  assert.match(text, /predict.*authoritative.*unverified/i);
});

test('trace-ability uses the shared read-only guide for supplied records and scopes tag reads', () => {
  const { data, body } = parseFrontmatter(read('trace-ability/SKILL.md'));
  assert.match(data.description, /Gameplay Ability System.*activation.*grants.*Gameplay Tag.*prediction/i);
  assert.equal(data['argument-hint'], '<question>');
  assert.notEqual(data['disable-model-invocation'], true);
  assert.ok(body.includes('`$ARGUMENTS`'));
  const route = body.split('\n\n').find((p) => p.includes('/references/gameplay-abilities.md'));
  assert.match(route, /before answering.*records.*supplied/i);
  assert.match(route, /for Gameplay Tag comparisons.*gameplay-tags\.md/i);
  assert.match(route, /read-only.*unavailable.*supplied evidence only.*stop/i);
  assert.match(body, /input and widget.*until.*ability system/i);
});

test('confirmed GAS calls and explicit questions route before repairs or discovery', () => {
  for (const name of ['fix-bug', 'unreal-mcp']) {
    const { data, body } = parseFrontmatter(read(name + '/SKILL.md'));
    assert.match(data.description, /Gameplay Ability System/i);
    const route = body.split('\n\n').find((p) => p.includes('/references/gameplay-abilities.md'));
    assert.ok(route, name);
    assert.match(route, /GAS.*confirmed.*call.*spec.*actor info.*prediction/i);
    if (name === 'fix-bug') assert.match(route, /stop before.*tests.*fix/i);
    else assert.match(route, /skip discovery.*first missing fact/i);
  }
  const section = guide('networking').split('### Gameplay Ability System')[1].split('\n## ')[0];
  assert.match(section, /gameplay-abilities\.md.*stop/i);
  assert.match(section, /separately authorized.*(?:cancel|refresh)/i);
  assert.ok(section.indexOf('gameplay-abilities.md') < section.search(/cancel|refresh/i));
});

test('an authoritative grant inventory and a stale avatar require different evidence', () => {
  const text = abilities();
  assert.match(text, /owner.*avatar.*possession/i);
  assert.match(text, /RefreshAbilityActorInfo.*stored.*pawn/i);
  assert.match(text, /complete.*authoritative.*pending/i);
  assert.match(text, /simulated.*(?:absence|missing|lack)/i);
  assert.match(text, /GetGrantedAbilities.*(?:no|omit).*spec handle/i);
  assert.match(text, /for each player.*earlier.*activation.*commit.*grant history.*avatar assignment/i);
});

test('tag checks preserve container, predicate direction and execution evidence', () => {
  const text = guide('gameplay-tags');
  assert.match(text, /HasTagExact.*explicit/i);
  assert.match(text, /child matches its parent.*reverse fails/i);
  assert.match(text, /HasAll.*HasAny/);
  assert.match(text, /source.*target.*absent.*empty/i);
  const verdict = text.split('\n').find((line) => line.includes('execution unverified'));
  assert.ok(verdict, 'Keep predicted matches separate from observed execution');
  assert.match(verdict, /name.*tag.*both containers.*(?:verdict|finding)/i);
  assert.match(verdict, /target cannot satisfy an owner requirement/i);
  assert.match(text, /GetTagInfo.*dictionary.*ownership/i);
  assert.match(text, /ListTags.*empty parent.*dictionary/i);
  assert.match(text, /offline.*no editor calls/i);
  assert.match(text, /authorized.*unreal-mcp\/SKILL\.md.*unavailable.*stop/i);
  assert.match(text, /would pass.*(?:ran|executed)/i);
  assert.match(verdict, /earlier rejection.*would pass.*execution unverified/i);
  assert.doesNotMatch(text, /gameplay-abilities\.md/);
  assert.match(abilities(), /only (?:when|for|if).*tag.*gameplay-tags\.md/i);
});

test('local prediction, commit and server reconciliation remain independent', () => {
  const text = abilities();
  assert.match(text, /TryActivateAbility.*request.*commit/i);
  assert.match(text, /run.*connection.*spec.*prediction key/i);
  assert.match(text, /never join by key alone/i);
  assert.match(text, /server.*accept.*reject/i);
  assert.match(text, /(?:rebound|return to).*correction/i);
  assert.match(text, /commit.*effect application.*target.*outcome.*cancel/i);
  assert.match(text, /GetAttributeValues.*(?:failed|failure).*zero/i);
  assert.match(text, /report.*authoritative payment.*separately.*commit/i);
  assert.match(text, /GetActiveEffects.*inhibit.*dynamic.*cooldown/i);
});

test('read-only GAS diagnosis rejects mutations and speculative native reads', () => {
  const text = abilities();
  assert.match(text, /supplied.*no editor calls/i);
  assert.match(text, /never.*grant.*activat.*(?:tag|effect)/i);
  assert.match(text, /do not (?:recommend|propose).*grant.*avatar/i);
  assert.match(text, /(?:never|do not).*CanActivateAbility.*Blueprint/i);
  assert.match(text, /(?:stale|unresolved).*TryLoad/);
  assert.match(text, /GetActorLabel.*(?:create|assign)/i);
  assert.match(text, /before.*GetAttributeValues.*owner.*same ASC.*stop/i);
  assert.match(text, /(?:error|failed).*empty.*(?:unknown|unverified)/i);
  assert.match(text, /(?:restricted|filtered).*stop.*bypass/i);
  assert.match(text, /PIE.*IsDirty.*GetCurrentLevel/i);
});
