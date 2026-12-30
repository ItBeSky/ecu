import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { antigravityFiles } from '../scripts/lib/targets/antigravity.mjs';
import { codexBuild } from '../scripts/lib/targets/codex.mjs';
import { portableFiles } from '../scripts/lib/targets/portable.mjs';
import { claudeText } from '../scripts/lib/targets/text.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(root + 'skills/' + path, 'utf8');
const refs = 'unreal-standards/references/';
const guide = refs + 'build-and-test.md';
const heading = 'Player controls, movement and combat (ECU)';
const section = (text) => text.split('## ' + heading + '\n')[1]?.split('\n## ')[0] ?? '';

function client(generate, base) {
  const files = new Map(generate(root).map(({ path, content }) => [path, content]));
  const prefix = base.replace('<ecu>/', '').replace('<skills>/', 'skills/');
  return { base, get: (path) => files.get(prefix + path) };
}

const clients = [
  { base: '${CLAUDE_PLUGIN_ROOT}/skills/', get: (path) => claudeText(read(path)) },
  client(codexBuild, '<ecu>/.codex-build/skills/'),
  client(antigravityFiles, '<ecu>/skills/ecu-'),
  client(portableFiles, '<skills>/ecu-'),
];

function checkScenario(title, requirements, related = []) {
  const source = section(read(guide));
  const scenario = source.split('### ' + title + '\n')[1]?.split('\n### ')[0];
  assert.ok(scenario, 'Missing guidance for ' + title);
  for (const pattern of requirements) assert.match(scenario, pattern);
  assert.match(source, /supplied.*only.*no.*discovery.*capture.*input/i);
  assert.match(source, /requested.*unverified/i);
  const anchor = 'build-and-test.md#' + title.toLowerCase().replaceAll(' ', '-');
  for (const { base, get } of clients) {
    assert.equal(section(get(guide)), source, base);
    for (const name of ['plan', 'review', 'test']) {
      const entry = get(name + '/SKILL.md').split('\nFilter:')[0];
      const route = entry.split('\n').find((line) => line.includes(heading));
      assert.ok(route?.includes(base + guide), base + name);
      if (name !== 'plan') assert.match(route, /stop before.*discovery/i);
    }
    for (const ref of related) assert.ok(get(refs + ref + '.md').includes(anchor), base + ref);
  }
}

test('022 keeps the selected item and confirms once across a physical device handoff', () => {
  checkScenario('Device handoff', [
    /controller.*disconnect.*keyboard/i,
    /same.*player.*focus.*selection.*prompt/i,
    /one.*confirm.*inventory.*balance/i,
    /simulat.*inject.*cannot.*physical/i,
  ], ['enhanced-input', 'gameplay-ui']);
});

test('025 compares jump height across measured frame rates with matching inputs', () => {
  checkScenario('Movement across frame rates', [
    /30.*60.*120.*FPS.*measured/i,
    /start.*velocity.*gravity.*press.*release/i,
    /elapsed time.*frame count/i,
    /apex.*takeoff.*tolerance/i,
    /sampling.*inconclusive/i,
  ], ['enhanced-input']);
});

test('050 aligns the visible attack with active collision and the resolved hit', () => {
  checkScenario('Attack timing', [
    /same attack.*target.*time/i,
    /before.*during.*after.*active window/i,
    /hitbox.*sweep.*hurtbox.*filters/i,
    /notify.*cannot.*hit/i,
    /contact.*damage.*separate|separate.*contact.*damage/i,
  ], ['gameplay-animation', 'physics-collision']);
});

test('weapon switching preserves ammunition across an interrupted reload', () => {
  checkScenario('Interrupted reload', [
    /weapon.*magazine.*reserve/i,
    /switch.*before.*after.*commit/i,
    /switch back.*late.*callback/i,
    /lost.*duplicated.*wrong weapon/i,
  ], ['enhanced-input']);
});

test('charged fire distinguishes a committed shot from a cancelled hold', () => {
  checkScenario('Charged fire', [
    /press.*hold.*release.*threshold/i,
    /one shot.*one cost/i,
    /cancel.*before.*commit.*release.*no shot/i,
    /after commit.*project/i,
  ], ['enhanced-input']);
});

test('028 distinguishes pickups without color or labels in a crowded inventory', () => {
  checkScenario('Pickup readability', [
    /health.*energy.*grayscale.*game size.*labels/i,
    /shape.*symbol.*crowded inventory/i,
    /rendered.*player.*unverified/i,
  ], ['gameplay-ui']);
});
