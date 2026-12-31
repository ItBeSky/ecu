// Compare one requested file set with one complete provider observation.
// No status refresh, staging, approval, provider command or editor connection.
import fs from 'node:fs';
import path from 'node:path';
import { matchesFile, projectRecords } from './version-control-status.mjs';

const trackingStates = new Set(['ignored', 'untracked', 'tracked', 'staged']);
const blocked = (reason) => ({ readOnly: true, executed: false, decision: 'blocked', reason });
const relative = (root, file) => path.relative(root, file).split(path.sep).join('/');

function canonical(name) {
  return (
    typeof name === 'string' &&
    name.length > 0 &&
    !/[:\\*?\p{Cc}]/u.test(name) &&
    name.split('/').every((part) => part && !/[ .]$/.test(part))
  );
}

function inventory({ paths, evidence }, ctx) {
  if (!Array.isArray(paths) || !paths.length || !paths.every(canonical) || new Set(paths).size !== paths.length)
    return null;
  if (evidence?.complete !== true || evidence.freshness !== 'current' || evidence.error) return null;
  const rows = projectRecords(ctx.project, evidence, ctx.workspace);
  if (!rows.size || rows.size !== evidence.files.length) return null;
  for (const [name, row] of rows) {
    if (!canonical(name) || !trackingStates.has(row?.tracking) || row.error) return null;
  }
  return rows;
}

function readText(file) {
  const info = fs.lstatSync(file);
  if (!info.isFile() || info.nlink !== 1 || info.size > 1024 * 1024) throw Error('Unverifiable local file.');
  const data = fs.readFileSync(file);
  if (data.includes(0)) throw Error('Unsupported text encoding.');
  return new TextDecoder('utf-8', { fatal: true }).decode(data);
}

// A direct shared directory exclusion protects a future checkout too. Do not
// infer protection from a private ignore, a partial glob or a later exception.
// Effective ignore status for each path still comes from the provider.
function protects(lines, folder, lore) {
  const expected = lore ? folder.toLowerCase() : folder;
  let covered = false;
  for (const line of lines) {
    const rule = lore ? line.trim().toLowerCase() : line.trimEnd();
    if (!rule || rule.startsWith('#')) continue;
    if (rule.startsWith('!')) covered = false;
    else if (rule === '/' + expected + '/' || (expected.includes('/') && rule === expected + '/')) covered = true;
  }
  return covered;
}

function unprotected(ctx, root, provider) {
  const lore = provider === 'lore';
  const marker = fs.lstatSync(path.join(root, lore ? '.lore' : '.git'));
  if (!marker.isDirectory() && (lore || !marker.isFile())) throw Error('Unknown repository root.');
  const folders = ctx.confirmed
    .filter((scope) => scope.provider === provider && (!scope.root || !path.relative(root, scope.root)))
    .flatMap((scope) => scope.boundaries);
  if (!folders.length) return [];
  const file = path.join(root, lore ? '.loreignore' : '.gitignore');
  const lines = fs.lstatSync(file, { throwIfNoEntry: false }) ? readText(file).split(/\r?\n/) : [];
  return folders
    .filter((folder) => !protects(lines, relative(root, folder), lore))
    .map((folder) => relative(ctx.dir, folder));
}

const generated =
  /(?:^|\/)(?:Binaries|DerivedDataCache|Intermediate|Saved|\.vs|\.idea|\.vscode)\/|\.(?:slnx?|suo|vcxproj(?:\..*)?|pdb|log|tmp)$/i;
const privateFile =
  /(?:^|\/)(?:\.env(?:\..*)?|\.codex\/.*|\.agents\/.*|DefaultEditorPerProjectUserSettings\.ini|credentials(?:\..*)?|id_rsa|id_ed25519)$|\.(?:pem|key|pfx|p12|keystore)$/i;
const config = /\.(?:ini|json|toml|ya?ml|config|uproject|uplugin)$/i;
const assignment =
  /(?:^|[^\w-])(?:[\w-]*(?:token|password|secret|api[_-]?key|private[_-]?key|access[_-]?key)|authorization)["']?\s*[:=]\s*(.+)/i;

function sensitive(text) {
  return text.split(/\r?\n/).some((line) => {
    if (/^\s*(?:[;#]|\/\/)/.test(line)) return false;
    const value = assignment.exec(line)?.[1]?.trim();
    return value && !/^(?:""|''|null)\s*[,}]?$/i.test(value);
  });
}

function inspectFile(dir, name, issues) {
  if (generated.test(name)) issues.push('generated');
  if (privateFile.test(name)) issues.push('sensitive');
  if (issues.length) return;
  const file = path.join(dir, name);
  try {
    if (!fs.lstatSync(file).isFile()) issues.push('unverified-file');
    else if (config.test(name) && sensitive(readText(file))) issues.push('sensitive');
  } catch {
    issues.push('unverified-file');
  }
}

function describe(file, tracking, intended, evidence, dir) {
  const issues = [];
  const included = tracking !== 'ignored' && tracking !== 'missing';
  if (intended && !included) issues.push(tracking);
  if (included) {
    if (!intended) issues.push('unexpected');
    if (file.status !== 'confirmed' || !file.root) issues.push('unverified-owner');
    else if (!matchesFile(file, evidence)) issues.push('different-repository');
    if (tracking === 'staged') issues.push('staged');
    inspectFile(dir, file.path, issues);
  }
  return { path: file.path, owner: file.provider ?? null, tracking, issues };
}

export function reviewSubmission(input, ctx, select) {
  if (!ctx.detect || ctx.declined || ['approval', 'operation', 'asset'].some((k) => Object.hasOwn(input, k)))
    return blocked('Review requires permitted local detection and no operation or approval.');
  const { paths, evidence } = input;
  const rows = inventory(input, ctx);
  if (!rows || !['git', 'lore'].includes(evidence.provider))
    return blocked('Supply a complete current inventory for one Git or Lore repository in this workspace.');
  const intended = new Set(paths);
  const selection = select(new Set([...paths, ...rows.keys()]));
  const reviewed = selection.files.map((file) =>
    describe(file, rows.get(file.path)?.tracking ?? 'missing', intended.has(file.path), evidence, ctx.dir),
  );
  const candidates = [...rows].filter(([, row]) => row.tracking !== 'ignored').map(([name]) => name);
  const result = {
    readOnly: true,
    executed: false,
    decision: 'blocked',
    provider: evidence.provider,
    candidates,
    files: reviewed,
    question: selection.question,
  };
  // Read shared rules only from a locally resolved owner, never an arbitrary supplied directory.
  const anchor = selection.files.find((file) => intended.has(file.path) && matchesFile(file, evidence));
  if (!anchor) return { ...result, reason: 'No confirmed target in the proposed repository.' };
  try {
    const gaps = unprotected(ctx, anchor.root, evidence.provider);
    const clear = !gaps.length && reviewed.every((file) => !file.issues.length);
    return { ...result, root: anchor.root, unprotected: gaps, decision: clear ? 'reviewed' : 'blocked' };
  } catch {
    return { ...result, reason: 'Cannot verify the shared ignore rules.' };
  }
}
