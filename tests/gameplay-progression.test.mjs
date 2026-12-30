import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { skillFiles, sourceAgents, sourceSkills } from '../scripts/lib/targets/common.mjs';
import { claudeText } from '../scripts/lib/targets/text.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(root + 'skills/' + path, 'utf8');
const ref = 'unreal-standards/references/save-games.md';
const heading = 'Progression, inventory and persistence (ECU)';
const section = (text) => text.split('## ' + heading + '\n')[1]?.split('\n## ')[0] ?? '';
const guide = section(read(ref));

// Check the published examples against the stated operation, including a second load or retry.
function example(name, start, outcome) {
  const rule = guide.split('\n').find((line) => line.startsWith('- **' + name + '.**'));
  assert.ok(rule, 'Missing guidance for ' + name);
  const row = guide.split('\n').find((line) => line.startsWith('| ' + name + ' |'));
  assert.ok(row, 'Missing example for ' + name);
  const counts = row.split('|').slice(3, -1).map((cell) => cell.split(',').map(Number));
  assert.deepEqual(counts, [start, outcome, outcome], name);
  return rule;
}

function checkRoutes(base, get) {
  assert.equal(section(get(ref)), guide, base);
  for (const name of ['plan', 'review', 'test', 'fix-bug']) {
    const entry = get(name + '/SKILL.md').split('\nFilter:')[0];
    const route = entry.split('\n').find((line) => line.includes(heading));
    assert.ok(route?.includes(base + ref), base + name);
    if (name !== 'plan') assert.match(route, /supplied.*only.*stop before.*discovery/i);
  }
}

test('020 preserves quest state and pays once across migration, completion and reload', () => {
  const rule = example('Save migration', [0, 10], [1, 10 + 5]);
  assert.match(rule, /old.*in progress.*finish.*save.*fresh process/i);
  assert.match(rule, /flag.*reward.*once/i);
  assert.match(guide, /original.*disposable.*cloud sync/i);
  assert.match(guide, /supplied.*only.*unverified/i);
  checkRoutes('${CLAUDE_PLUGIN_ROOT}/skills/', (path) => claudeText(read(path)));
  const ctx = { skills: sourceSkills(root), agents: sourceAgents(root) };
  for (const [client, base] of [
    ['codex', '<ecu>/.codex-build/skills/'],
    ['antigravity', '<ecu>/skills/ecu-'],
    ['portable', '<skills>/ecu-'],
  ]) {
    const files = new Map(skillFiles(root, client, ctx).map(({ path, content }) => [path, content]));
    const prefix = base.replace('<ecu>/', '').replace('<skills>/', 'skills/');
    checkRoutes(base, (path) => files.get(prefix + path));
  }
});

test('031 reconciles an interrupted transition with a single confirmed fare', () => {
  const rule = example('Interrupted trip', [0, 10], [1, 10 - 3]);
  assert.match(rule, /before.*after.*debit.*destination/i);
  assert.match(rule, /resume.*location.*balance/i);
  assert.match(rule, /unknown.*receipt.*retry/i);
});

test('030 checks early possession against the intended route and prevents repeat payouts', () => {
  const rule = example('Early pickup', [1, 0, 0], [0, 1, 1]);
  assert.match(rule, /before.*accept.*after/i);
  assert.match(rule, /counter.*turn.in.*consum.*reward/i);
  assert.match(rule, /project.*rule.*unresolved/i);
});

test('a bulk level gain accounts for each eligible milestone exactly once', () => {
  const levels = [2, 3, 4];
  const rule = example('Multiple levels', [1, 0], [levels.at(-1), levels.length]);
  assert.match(rule, /single.*incremental.*same.*experience/i);
  assert.match(rule, /threshold.*reward IDs.*duplicate/i);
});

test('crafting reconciles inputs and outputs on success, rejection and rollback', () => {
  const rule = example('Crafting', [4, 0], [4 - 2, 1]);
  assert.match(rule, /ingredients.*output.*capacity/i);
  assert.match(rule, /before commit.*unchanged.*after commit.*rollback/i);
});

test('a repeated transfer conserves quantities and unique item identities', () => {
  const rule = example('Transfer', [5, 1], [5 - 2, 1 + 2]);
  assert.match(rule, /source.*destination.*instance ID/i);
  assert.match(rule, /same operation ID.*once.*distinct/i);
  assert.match(guide, /authoritative.*local.*entitlement/i);
});

test('scaling checks both sides of a cap and accounts for excess progression', () => {
  const level = Math.min(9 + 2, 10);
  const rule = example('Level cap', [9, 0], [level, level - 9]);
  assert.match(rule, /below.*at.*above/i);
  assert.match(rule, /soft.*hard.*rounding.*excess/i);
  assert.match(rule, /scaled.*reward/i);
});
