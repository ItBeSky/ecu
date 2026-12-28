import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan } from '../../tests/fixtures/asset-rename.mjs';

const script = fileURLToPath(new URL('./commandlet.py', import.meta.url));
export const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const hash = (file) => digest(fs.readFileSync(file));
export function put(file, value) {
  const body = JSON.stringify(value, null, 2);
  fs.writeFileSync(file, body, { flag: 'wx' });
  return digest(body);
}
const asset = (dir, pkg) => path.join(dir, pkg.slice('/Game/'.length) + '.uasset');

export function inventory(dir) {
  const files = {};
  function scan(folder) {
    assert(fs.lstatSync(folder).isDirectory(), 'Unsafe content directory');
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) scan(file);
      else {
        assert(entry.isFile() && entry.name.endsWith('.uasset'), 'Unexpected content file or link');
        files['/Game/' + path.relative(dir, file).replaceAll('\\', '/').slice(0, -7)] = hash(file);
      }
    }
  }
  scan(dir);
  return files;
}

export function checkEngine(engine, templates) {
  assert(path.isAbsolute(engine) && path.basename(engine) === 'Engine', 'Expected the absolute Engine directory');
  const { MajorVersion, MinorVersion, PatchVersion, Changelist } = JSON.parse(
    fs.readFileSync(path.join(engine, 'Build/Build.version'), 'utf8'),
  );
  const build = [MajorVersion, MinorVersion, PatchVersion, Changelist];
  assert.deepEqual(build, [5, 9, 0, 61469031], 'BatchLab engine build mismatch');
  const editor = path.join(engine, 'Binaries/Win64/UnrealEditor-Cmd.exe');
  assert(fs.lstatSync(editor).isFile(), 'Missing editor commandlet');
  const inputs = path.resolve(engine, '../Templates/TemplateResources/High/Input/Content');
  const files = {};
  for (const pkg of Object.keys(plan.files)) {
    if (pkg === plan.sibling) continue;
    const file = path.join(inputs, pkg.slice('/Game/Input/'.length) + '.uasset');
    assert(fs.lstatSync(file).isFile() && hash(file) === templates[pkg], 'BatchLab template mismatch ' + pkg);
    files[pkg] = file;
  }
  return { editor, build, files };
}

function copyAssets(sources, dir) {
  fs.mkdirSync(dir);
  for (const [pkg, file] of Object.entries(sources)) {
    const target = asset(dir, pkg);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(file, target, fs.constants.COPYFILE_EXCL);
  }
}

function descriptor(dir) {
  const project = path.join(dir, 'RenameLab.uproject');
  put(project, {
    FileVersion: 3,
    EngineAssociation: '5.9',
    Plugins: ['PythonScriptPlugin', 'EnhancedInput', 'EditorScriptingUtilities', 'AndroidFileServer'].map(
      (Name) => ({ Name, Enabled: Name !== 'AndroidFileServer' }),
    ),
  });
  fs.mkdirSync(path.join(dir, 'Config'));
  fs.writeFileSync(
    path.join(dir, 'Config/DefaultEngine.ini'),
    '[/Script/EngineSettings.GameMapsSettings]\nEditorStartupMap=/Engine/Maps/Entry\nGameDefaultMap=/Engine/Maps/Entry\n',
    { flag: 'wx' },
  );
  return project;
}

function invoke(ctx, dir, request) {
  const project = descriptor(dir);
  const local = path.join(dir, 'commandlet.py');
  fs.copyFileSync(script, local, fs.constants.COPYFILE_EXCL);
  assert.equal(hash(local), ctx.worker, 'Worker changed');
  const ticket = randomUUID();
  const requestHash = put(path.join(dir, 'request.json'), { ...request, ticket, project });
  const log = path.join(dir, 'Editor.log');
  const result = ctx.launch(
    ctx.engine.editor,
    [
      project,
      '-run=pythonscript',
      '-script=' + local.replaceAll('\\', '/'),
      '-unattended',
      '-nop4',
      '-nosound',
      '-nullrhi',
      '-NoSplash',
      '-NoLiveCoding',
      '-NoAnalytics',
      '-NoAssetRegistryCache',
      '-culture=en',
      '-ini:EditorPerProjectUserSettings:[/Script/ModelContextProtocol.ModelContextProtocolSettings]:bAutoStartServer=False',
      '-abslog=' + log,
    ],
    {
      cwd: dir,
      stdio: 'ignore',
      env: { ...process.env, ECU_RENAME_TICKET: ticket, ECU_RENAME_REQUEST: requestHash },
      timeout: 150000,
      windowsHide: true,
    },
  );
  if (result.error) throw result.error;
  assert.equal(result.status, 0, 'Editor exited unsuccessfully');
  const body = fs.readFileSync(log, 'utf8');
  assert.match(body, /Engine Version: 5\.9\.0-61469031\b/, 'Wrong engine log');
  assert.match(body, /Python script executed successfully/, 'Missing script success in log');
  assert.match(body, /Success - 0 error\(s\), 0 warning\(s\)/, 'Unclean commandlet log');
  assert.doesNotMatch(body, /Fatal error:|Assertion failed|Ensure condition failed/i, 'Unclean editor log');
  const data = JSON.parse(fs.readFileSync(path.join(dir, 'result.json'), 'utf8'));
  assert.equal(data.session, ticket, 'Session mismatch');
  assert.equal(data.stage, request.stage, 'Stage mismatch');
  assert.deepEqual(data.dirty, [], 'Dirty packages');
  if (!request.save) assert.deepEqual(data.attempts, [], 'Write attempt during read-only phase');
  if (request.stage === 'apply') assert.deepEqual(data.attempts, data.writes, 'Unresolved write attempt');
  assert.deepEqual(data.files, inventory(path.join(dir, 'Content')), 'Editor and disk inventories differ');
  ctx.evidence.push({
    stage: request.stage,
    session: ticket,
    request: requestHash,
    log: hash(log),
    result: hash(path.join(dir, 'result.json')),
  });
  return data;
}

export function content(root, stage) {
  return path.join(root, stage, 'Content');
}

// Every observation starts in a new project. Only allowlisted asset bytes cross process boundaries.
export function visit(ctx, stage, prior, expected, snapshot) {
  const dir = path.join(ctx.root, stage);
  fs.mkdirSync(dir);
  const target = content(ctx.root, stage);
  const sources = (label, files) =>
    Object.fromEntries(Object.keys(files).map((pkg) => [pkg, asset(content(ctx.root, label), pkg)]));
  copyAssets(prior ? sources(prior, expected) : ctx.engine.files, target);
  assert.deepEqual(inventory(target), expected, 'Changed stage input');
  if (stage === 'restore') {
    fs.renameSync(target, path.join(dir, 'BeforeRecovery'));
    copyAssets(sources('preview', snapshot), target);
    assert.deepEqual(inventory(target), snapshot, 'Restored bytes differ');
  }
  return invoke(ctx, dir, {
    stage,
    expected: snapshot ?? expected,
    save: ['seed', 'occupy', 'apply'].includes(stage),
  });
}
