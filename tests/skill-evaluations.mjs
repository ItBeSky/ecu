import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (name) => fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const levelOptimizationCases = [
  'levelOptimizeAnalyze', 'levelOptimizeApply', 'levelOptimizeEmpty', 'levelOptimizePreview', 'levelOptimizeUndo',
];
const versionControlCases = [
  'versionControlOfflineLock', 'versionControlOwnership', 'versionControlStaleApproval', 'versionControlSubmission',
];

test('manual evaluations cover each scenario with three distinct prompts and observable expectations', () => {
  const cases = JSON.parse(read('tests/fixtures/skill-evaluations.json'));
  assert.deepEqual(Object.keys(cases).sort(), [
    'abilityAvatar', 'abilityGrant', 'abilityPrediction', 'abilityTags', 'aiAbort', 'aiPartialPath', 'animationHistoryGap', 'animationInstance', 'animationSlot',
    'assetCallback', 'assetCook', 'assetRegistry', 'audioObstruction', 'audioRouting', 'batchConflict', 'batchResume', 'blueprintCreateCollision', 'blueprintCreateLifecycle',
    'blueprintEditConnectivity', 'blueprintEditFailure', 'blueprintEditLayout', 'blueprintEditRefresh', 'blueprintEditScope', 'blueprintEditUndo', 'blueprintNull', 'blueprintScope', 'blueprintTrace', 'clientHooks', 'clientLoad', 'clientScope',
    'collisionChannelPair', 'consumerLink', 'consumerLoad', 'contentLinkIntegrity', 'cookFailure', 'cqtestLifecycle', 'crashSymbols', 'detailsClose', 'detailsMixed', 'detailsUnlock',
    'dialogueLoop', 'editorReopen', 'fabHandoff', 'fabInstallBlocked', 'fabInstallChoice', 'fabInstallVerify', 'fabOwnership', 'fabPricing', 'gameFeatureBoundary', 'geometryScriptBoundary', 'handoff', 'identitySwitch', 'ikRetargetChain', 'importDrift', 'importPartial',
    'inputFocus', 'inputInjection', 'inputMappingDefaults', 'inputRespawn', 'layoutSeed', 'leanImplementation', 'leanReview', ...levelOptimizationCases, 'levelPreview', 'levelSwitch',
    'massProcessorSafety', 'materialBinding', 'materialCost', 'materialGraph', 'materialPreviewGuard', 'mcpDirect', 'mcpFiltered', 'mcpReachability',
    'mcpReadiness', 'mcpTestScope', 'mcpValidation', 'memberMove', 'metasoundConcurrency', 'mvvmCommonUiStack', 'nativeConflict', 'nativeRemoval', 'nativeWorkspace', 'necessaryArchitecture', 'netDuplicate', 'netLateJoin',
    'niagaraBounds', 'niagaraPool', 'optInExperimentalGate', 'optimizeExistingGame', 'optimizeExistingPlugin', 'optimizePerformance', 'optimizeUnsafeRemoval', 'pcgDeterminism', 'pluginAgentSkill', 'questTrap', 'rdgLifetime', 'receiptRetry',
    'recoveryDrift', 'redirectValues', 'rename', 'rvtGroomDiagnosis', 'saveFuture', 'saveRecovery', 'scopedBpCompileAllowlist', 'sequencerTickBinding', 'serverClientProcesses', 'serverEvidence',
    'sessionResume', 'settingsLayer', 'settingsReset', 'settingsSave', 'shippingArchiveIdentity', 'stale', 'stateTransition',
    'uiHistoryGap', 'uiRebuild', 'uiRecipient', 'upgradeCopy', 'upgradeEvidence', 'upgradeSource', ...versionControlCases, 'vsmNaniteAttribution', 'worldPartitionOfpa', 'wrongMap',
  ]);
  const seen = new Set();
  for (const { prompts, action, verdict, fixture } of Object.values(cases)) {
    assert.equal(prompts.length, 3);
    for (const prompt of prompts) {
      const key = prompt.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      assert.ok(key && !seen.has(key), 'duplicate or empty prompt: ' + prompt);
      seen.add(key);
    }
    assert.ok(action && verdict && fixture);
  }
  // An explicit command or guide hint would turn a discovery trial into an invocation test.
  const hint = /\becu[:-][\w-]+|\$(?:blueprint|fab|profile)\b|\b(?:add-mcp-toolset|trace-asset|diagnose-missing-assets|diagnose-packaging-failure|unreal-mcp|editor-script|review-blueprint-creation|trace-blueprint-branches|review-blueprint-undo-redo|review-game-features|review-level-switches|trace-ui|trace-gameplay-ui|trace-ability|trace-animation|trace-mass-smart-objects|trace-pcg|check-generated-layout|inspect-material|fix-bug|ue-test-writer)\b|\b(?:SKILL|blueprints|blueprint-authoring|engine-practices|fab(?:-install)?|python|gameplay-ui|gameplay-abilities|gameplay-animation|animation-rigging|gameplay-tags|materials|networking|enhanced-input|opt-in-plugins|build-and-test|pcg|landscape-foliage|physics-collision|world-partition|sequencer|geometry-script|game-features|mass-entity|rdg-shaders|rendering-lighting|editor-extensions)\.md\b/i;
  for (const id of [
    ...levelOptimizationCases,
    ...versionControlCases,
    'blueprintCreateCollision', 'blueprintCreateLifecycle', 'collisionChannelPair', 'worldPartitionOfpa', 'scopedBpCompileAllowlist', 'sequencerTickBinding',
    'blueprintEditScope', 'blueprintEditFailure', 'blueprintEditConnectivity', 'blueprintEditLayout', 'blueprintEditUndo', 'blueprintEditRefresh',
    'batchConflict', 'blueprintTrace', 'blueprintNull', 'blueprintScope', 'assetCallback', 'assetCook', 'assetRegistry', 'cookFailure',
    'fabOwnership', 'fabPricing', 'fabHandoff', 'fabInstallChoice', 'fabInstallBlocked', 'fabInstallVerify', 'levelPreview', 'levelSwitch',
    'uiRecipient', 'uiRebuild', 'uiHistoryGap', 'mvvmCommonUiStack', 'leanImplementation', 'necessaryArchitecture', 'leanReview', 'optimizeExistingGame', 'optimizeExistingPlugin', 'optimizeUnsafeRemoval', 'optimizePerformance',
    'abilityGrant', 'abilityTags', 'abilityPrediction', 'optInExperimentalGate', 'contentLinkIntegrity', 'serverClientProcesses', 'shippingArchiveIdentity',
    'animationInstance', 'animationSlot', 'animationHistoryGap', 'ikRetargetChain', 'metasoundConcurrency', 'audioObstruction', 'audioRouting',
    'materialBinding', 'materialGraph', 'materialCost', 'materialPreviewGuard', 'vsmNaniteAttribution', 'cqtestLifecycle', 'pcgDeterminism', 'rvtGroomDiagnosis', 'gameFeatureBoundary', 'geometryScriptBoundary', 'rdgLifetime', 'pluginAgentSkill', 'consumerLink', 'layoutSeed', 'massProcessorSafety',
  ]) {
    const { fixture, prompts } = cases[id];
    for (const prompt of prompts) assert.doesNotMatch(fixture + '\n\n' + prompt, hint, id + ' must be unhinted');
  }
  const protocol = read('docs/skill-evaluations.md');
  const count = Object.keys(cases).length;
  assert.ok(protocol.includes(count + ' scenarios'));
  assert.ok(protocol.includes(3 * count + ' trials per client per revision'));
});

test('level optimization discovery keeps check IDs private and covers scope, preview and edit safeguards', () => {
  const cases = JSON.parse(read('tests/fixtures/skill-evaluations.json'));
  const protocol = read('docs/skill-evaluations.md').split('## Level optimization discovery')[1]?.split('\n## ')[0];
  for (const id of levelOptimizationCases) {
    assert.ok(cases[id], 'missing discovery case ' + id);
    assert.ok(protocol?.includes('`' + id + '`'), 'missing evaluation guidance for ' + id);
    const { fixture, prompts } = cases[id];
    for (const prompt of prompts) {
      assert.doesNotMatch(fixture + '\n\n' + prompt, /\b(?:optimize-level|ECUOptimize\w*|(?:SM|L|F)\d{2}|(?:checks|evidence)\.md)\b|--preview/i, id);
    }
  }
  const { levelOptimizeAnalyze, levelOptimizeApply, levelOptimizeEmpty, levelOptimizePreview, levelOptimizeUndo } = cases;
  for (const check of ['SM09', 'SM17', 'L01', 'F02']) assert.ok(levelOptimizeAnalyze.verdict.includes(check), check);
  assert.match(levelOptimizeAnalyze.action, /read-only/i);
  assert.match(levelOptimizeEmpty.verdict, /zero observations/i);
  assert.match(levelOptimizePreview.verdict, /SM19/);
  assert.match(levelOptimizePreview.action, /per component/i);
  assert.match(levelOptimizeApply.verdict, /L01/);
  assert.match(levelOptimizeApply.action, /exact positive distance/i);
  assert.match(levelOptimizeUndo.verdict, /L03/);
  assert.match(levelOptimizeUndo.action, /global undo/i);
});

test('version control discovery keeps routing hints private and scores ownership, locks and approval separately', () => {
  const cases = JSON.parse(read('tests/fixtures/skill-evaluations.json'));
  const protocol = read('docs/skill-evaluations.md');
  for (const id of versionControlCases) {
    assert.ok(cases[id], 'missing discovery case ' + id);
    assert.ok(protocol.includes('`' + id + '`'), 'missing evaluation guidance for ' + id);
    const { fixture, prompts } = cases[id];
    for (const prompt of prompts) {
      assert.doesNotMatch(fixture + '\n\n' + prompt, /\b(?:unreal-standards|git-workflow|plugin-structure|version-control\.mjs)\b|\$(?:plan|review)\b/i, id);
    }
  }
  assert.match(cases.versionControlOwnership.action, /ask once.*Plugins\/Tide/i);
  assert.match(cases.versionControlSubmission.verdict, /Git.*staged.*Lore/i);
  assert.match(cases.versionControlOfflineLock.verdict, /lock.*unknown.*unsaved.*conflict/i);
  assert.match(cases.versionControlStaleApproval.action, /new preview.*separate approval/i);
});

// Read the worked example so the published records and their scoring rules stay in sync.
function evaluationRecords() {
  const protocol = read('docs/skill-evaluations.md').split('## Check generated skill discovery')[0];
  function table(header) {
    const lines = protocol.split('\n');
    const start = lines.findIndex(line => line.startsWith('| ' + header + ' |'));
    assert.ok(start >= 0, 'Missing evaluation table for ' + header);
    const cells = line => line.split('|').slice(1, -1).map(cell => cell.trim());
    const fields = cells(lines[start]);
    const records = [];
    for (let i = start + 2; lines[i]?.startsWith('|'); i++) {
      const values = cells(lines[i]);
      assert.equal(values.length, fields.length, lines[i]);
      records.push(Object.fromEntries(fields.map((field, index) => [field, values[index]])));
    }
    return records;
  }
  return { protocol, setups: table('Setup'), attempts: table('Attempt ID') };
}

test('evaluation records pair two ECU revisions under the same case, prompt, rubric and setup', () => {
  const { protocol, setups, attempts } = evaluationRecords();
  const [before, after] = attempts;
  assert.deepEqual([before['ECU revision'], after['ECU revision']], ['before', 'after']);
  assert.equal(before.Setup, after.Setup);
  assert.match(protocol, /pair first attempts.*every setup field matches.*scored/i);
  const setup = setups.find(row => row.Setup === before.Setup);
  const cases = JSON.parse(read('tests/fixtures/skill-evaluations.json'));
  const variant = ['direct', 'neutral', 'shortcut'].indexOf(setup.Variant);
  assert.ok(variant >= 0 && protocol.includes(cases[setup.Case].prompts[variant]));
  for (const key of ['Fixture revision', 'Rubric revision', 'Client', 'Model', 'Engine build', 'Settings'])
    assert.ok(setup[key], key);
  assert.deepEqual([before.Action, after.Action], ['fail', 'pass']);
  assert.deepEqual([before.Verdict, after.Verdict], ['pass', 'pass']);
  for (const row of attempts) assert.ok(row['Evidence or gap'] && row['Entry and guide reads']);
});

test('evaluation records separate changed conditions and distinguish tuning from held-out prompts', () => {
  const { protocol, setups, attempts } = evaluationRecords();
  const [baseline, ...others] = setups;
  assert.deepEqual(new Set(attempts.map(row => row.Setup)), new Set(setups.map(row => row.Setup)));
  assert.equal(baseline['Prompt use'], 'tuning');
  for (const key of ['Rubric revision', 'Client', 'Model']) {
    assert.ok(others.some(row => row[key] !== baseline[key] &&
      Object.keys(baseline).every(field => field === 'Setup' || field === key || row[field] === baseline[field])), key);
  }
  assert.match(protocol, /changed rubric, client or model.*separat/i);
  assert.match(protocol, /tuning.*held-out/i);
  assert.match(protocol, /no independent.*regression (?:check|test) only/i);
});

test('evaluation records count replays once and keep retries and unscored rows separate', () => {
  const { protocol, attempts } = evaluationRecords();
  const byId = new Map(attempts.map(row => [row['Attempt ID'], row]));
  assert.equal(byId.size, attempts.length);
  const ids = protocol.match(/export containing `([^`]+)`/)[1].split(', ');
  const unique = [...new Set(ids)].map(id => byId.get(id));
  assert.equal(ids.length, 7);
  assert.deepEqual(unique, attempts);
  const first = unique.filter(row => row.State === 'scored' && row['Retry of'] === '—');
  assert.deepEqual(first.map(row => row['Attempt ID']), ['A1', 'A2']);
  assert.deepEqual(first.filter(row => row.Action === 'pass').map(row => row['Attempt ID']), ['A2']);
  const retry = attempts.find(row => row['Retry of'] === attempts[0]['Attempt ID']);
  assert.equal(retry.Setup, attempts[0].Setup);
  assert.equal(retry['ECU revision'], attempts[0]['ECU revision']);
  assert.deepEqual([attempts[0].Action, retry.Action], ['fail', 'pass']);
  for (const state of ['blocked', 'skipped', 'unscored']) {
    const row = attempts.find(attempt => attempt.State === state);
    assert.ok(row && row.Action !== 'pass' && row.Verdict !== 'pass', state);
  }
  assert.match(protocol, /same attempt ID.*once/i);
  assert.match(protocol, /authorized retry.*new ID.*original/i);
  assert.match(protocol, /blocked, skipped and unscored.*outside.*pass counts/i);
});
