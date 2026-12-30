import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { convertSkill, sourceAgents, sourceSkills } from '../scripts/lib/targets/common.mjs';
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
