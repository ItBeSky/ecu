import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { targets } from '../cli/targets.mjs';
import { payload } from '../cli/files.mjs';
import { PACKAGE, REPO } from '../cli/version.mjs';
import { releaseReadme } from '../release/pack.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8').replaceAll('\r', '');
const english = read('README.md');
const locales = 'ar bn de-DE es fr-FR it-IT ja-JP ko-KR pl pt-BR ru th tr uk-UA vi-VN zh-CN zh-TW'.split(' ');
const pages = ['README.md', ...locales.map((id) => `docs/${id}/README.md`)];
const resolve = (file, ref) => path.posix.join(path.posix.dirname(file), ref);
const commands = (text) =>
  [...text.matchAll(/^\| `(\/ecu:[^`]+)` \|/gm)]
    .map((m) => m[1])
    .filter((cmd) => cmd !== '/ecu:install-rules')
    .sort();

// The translated guides group related English sections. These markers identify
// the localized headings without constraining their spelling or punctuation.
const sections =
  'start support clients installation mcp first-plugin workflows build agents hooks settings troubleshooting faq contribute'.split(
    ' ',
  );

function checkLinks(file, text) {
  const links = [...text.matchAll(/(?:\]\(|(?:src|href)=")([^")\s]+)/g)].map((m) => m[1]);
  const local = links.filter((ref) => !ref.startsWith('https://'));
  const menu = [...text.matchAll(/href="([^"]+\/README\.md)" lang=/g)].map((m) => resolve(file, m[1]));
  assert.deepEqual(menu.sort(), pages.filter((page) => page !== file).sort(), file);
  for (const ref of local) {
    const [dest, id] = ref.split('#');
    const target = dest ? resolve(file, dest) : file;
    assert.ok(!target.startsWith('../') && fs.existsSync(path.join(root, target)), file + ' → ' + ref);
    if (!id) continue;
    const body = target === file ? text : read(target);
    const headings = [...body.matchAll(/^#+ (.+)$/gm)].map((m) =>
      m[1]
        .toLowerCase()
        .replace(/[^\p{L}\p{N} _-]/gu, '')
        .replaceAll(' ', '-'),
    );
    assert.ok(headings.includes(id) || body.includes(`<a name="${id}">`), file + ' → ' + ref);
  }
}

test('the English README links to every translation and local reference', () => {
  checkLinks('README.md', english);
});

test('all README guides use the ECU repository for cloning and issues and the npm scope for setup', () => {
  const repo = 'https://github.com/' + REPO;
  for (const file of pages) {
    const text = read(file);
    assert.ok(text.includes('git clone ' + repo + '.git'), file + ' clone');
    assert.ok(text.includes(repo + '/issues/new/choose'), file + ' issues');
    assert.ok(text.includes('npx ' + PACKAGE + '@latest setup'), file + ' setup');
  }
});

test('English overview and FAQ distinguish read-only inspection from approved Actor creation', () => {
  const description = read('docs/ecu-overview.svg').match(/<desc[^>]*>([^<]+)<\/desc>/)?.[1] ?? '';
  assert.match(description, /read-only.*approved.*Actor Blueprint creation/i);
  const faq = english.split('**Can ECU generate a Blueprint?**')[1]?.split('\n\n**')[0] ?? '';
  assert.match(faq, /one Actor Blueprint.*explicit request/i);
  assert.match(faq, /BP_.*collision.*approv/i);
  assert.match(faq, /never overwrites/i);
});

test('archive documentation resolves local links and the README pins repository links to the release tag', () => {
  const version = '1.2.3-rc.4';
  const text = releaseReadme(english, version);
  const base = 'https://github.com/ItBeSky/ecu/blob/v' + version + '/';
  for (const file of [...pages.slice(1), 'CONTRIBUTING.md#readme-translations']) {
    assert.ok(text.includes(base + file), file);
  }
  assert.ok(text.includes('https://raw.githubusercontent.com/ItBeSky/ecu/v' + version + '/docs/ecu-overview.svg'));
  assert.ok(text.includes('(docs/installation.md#unreal-project-skills)'));
  const files = payload(root, true);
  for (const page of ['README.md', 'COMPATIBILITY.md', 'docs/installation.md', 'docs/troubleshooting.md']) {
    const body = page === 'README.md' ? text : read(page);
    for (const [, link] of body.matchAll(/(?:\]\(|(?:src|href)=")([^")\s]+)/g)) {
      if (link.startsWith('https://') || link.startsWith('#')) continue;
      const dest = resolve(page, link.split('#')[0]);
      assert.ok(files.includes(dest) || (dest.endsWith('/') && files.some((file) => file.startsWith(dest))), page + ' → ' + link);
    }
  }
});

test('project skills, settings panels and MCP discovery stay consistent across the guides', () => {
  const preview = 'node cli/ecu.mjs install --unreal --project "path/to/project" --offline --dry-run';
  const issues = [];
  for (const file of pages) {
    const text = read(file);
    if (!text.includes(preview) || !text.includes('Skills/ECU') || !text.includes('installation.md#unreal-project-skills'))
      issues.push(file);
    assert.doesNotMatch(text, /Unreal MCP \+ All Toolsets/);
    assert.ok(text.includes('`list_toolsets`'), file);
    const settings = text.split('\n').find((line) => line.startsWith('| `/ecu:add-settings-page '));
    assert.ok(settings?.includes('Editor Preferences') && settings.includes('Project Settings'), file);
  }
  assert.deepEqual(issues, []);
  for (const file of ['docs/client-folders.md', 'docs/installation.md']) {
    const text = read(file);
    assert.match(text, /direct tools/i);
    assert.match(text, /search mode.*list_toolsets/i);
    assert.ok(text.includes('Skills/ECU/'));
  }
});

for (const file of pages.slice(1)) {
  test(`${file} covers the current clients, commands, examples and navigation`, () => {
    const text = read(file);
    checkLinks(file, text);
    assert.deepEqual(
      [...text.matchAll(/^<a name="([\w-]+)"><\/a>\n\n## .+$/gm)].map((m) => m[1]),
      sections,
    );
    assert.deepEqual(commands(text), commands(english));
    const blueprint = text.split('\n').find((line) => line.startsWith('| `/ecu:blueprint '));
    assert.ok(blueprint?.includes('BP_'), file + ' missing Actor Blueprint naming in the command table');
    const faq = text.split('<a name="faq"></a>')[1].split('<a name="contribute"></a>')[0];
    assert.match(faq, /BP_/, file + ' missing Actor Blueprint creation in the FAQ');
    const clients = text.split('<a name="clients"></a>')[1].split('<a name="installation"></a>')[0];
    const ids = [...clients.matchAll(/\(`([\w-]+)`\)/g)].map((m) => m[1]);
    assert.deepEqual(ids.sort(), [...targets].sort());
    const examples = [...english.matchAll(/^npx @mrbusysky\/ecu@latest (?:setup|install .+)$/gm)].map((m) => m[0]);
    const roles = [...english.matchAll(/^\| `(ecu:ue-[\w-]+)`/gm)].map((m) => m[1]);
    for (const value of [
      ...examples,
      ...roles,
      '/ecu:doctor',
      '$ecu:doctor',
      '/ecu-doctor',
      'ecu-doctor',
      '$ecu:install-agents',
      '/ecu:install-rules',
      '/ecu:build --mode regenerate',
      '/ecu:build --target PilotEditor --mode regenerate-build',
      '/ecu:build --plugin OrbitCheck --package --binary-only',
      '/ecu:package-game Win64 Development --smoke /Game/Maps/Entry',
      'ECUBuild.bat',
      'ECUBuild.command',
      'ECUBuild.sh',
      'Source/',
      'Intermediate/',
      'Saved/ECU/BuildResult.json',
      'http://127.0.0.1:8000/mcp',
      'ModelContextProtocol.GenerateClientConfig ClaudeCode',
      'ModelContextProtocol.GenerateClientConfig Codex',
    ]) {
      assert.ok(text.includes(value), file + ' missing ' + value);
    }
  });
}

test('localized workflows cover Unreal diagnostics, explicit Shipping and the verification guides', () => {
  const topics = [
    '../../skills/unreal-mcp/references/fab-install.md',
    'Chaos', 'World Partition', 'Data Layers', 'OFPA', 'Sequencer', 'Movie Render Graph',
    'CommonUI', 'MVVM', 'Vercidium Audio', 'IK Retargeter', 'Control Rig', 'Nanite', 'Lumen',
    'MegaLights', 'Landscape', 'RVT', 'PCG', 'WPO', 'Groom', 'editor-script', 'Geometry Scripting',
    'Mutable', 'Mover', 'GameplayCameras', 'UnrealCanvas', 'InputToolset',
    'StateTree', 'check-evidence.mjs', 'Win64 Shipping',
    '../../COMPATIBILITY.md#unreal-validation',
    '../troubleshooting.md#codex-lists-a-skill-but-cannot-read-it-on-windows',
  ];
  const missing = [];
  for (const file of pages.slice(1)) {
    const workflows = read(file).split('<a name="workflows"></a>')[1].split('<a name="build"></a>')[0];
    const guidance = workflows.split('\n### ').slice(1).join('\n');
    const gaps = topics.filter((topic) => !guidance.includes(topic));
    if (gaps.length) missing.push({ file, gaps });
  }
  assert.deepEqual(missing, []);
});
