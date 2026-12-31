// Read only supplied evidence. No Git commands, provider sessions or editor operations.
import path from 'node:path';

function samePath(actual, expected) {
  return typeof actual === 'string' && path.isAbsolute(actual) && path.relative(expected, actual) === '';
}

function freshness(record) {
  if (!record) return 'missing';
  // An offline refresh can also carry an error. Preserve it as offline so provider locks stay unknown.
  if (record.freshness === 'offline') return 'offline';
  if (record.error) return 'unavailable';
  return ['current', 'stale', 'unavailable'].includes(record.freshness) ? record.freshness : 'unknown';
}

function owner(value) {
  return typeof value === 'string' && value.trim() && !/\p{Cc}/u.test(value) ? value.trim() : 'unknown';
}

// Accept the two-column Git porcelain v1 code only from an already scoped status record.
// An absent row is never proof that a tracked path is clean.
function gitState(xy) {
  const common = { conflict: 'none' };
  if (xy === 'clean') return { ...common, local: 'clean' };
  if (xy === '??') return { ...common, local: 'untracked' };
  if (xy === '!!') return { ...common, local: 'ignored' };
  if (/^(DD|AU|UD|UA|DU|AA|UU)$/.test(xy)) return { ...common, local: 'unmerged', conflict: 'conflicted' };
  if (!/^[ MTADRC][ MTADRC]$/.test(xy) || xy === '  ') return {};
  const local = xy[0] === ' ' ? 'modified' : xy[1] === ' ' ? 'staged' : 'staged-and-modified';
  return { ...common, local, gitXY: xy };
}

function localState(q) {
  if (q.isIgnored === true) return 'ignored';
  if (q.isDeleted === true) return 'deleted';
  if (q.isAdded === true) return 'added';
  if (q.isSourceControlled === false) return 'untracked';
  if (q.isModified === true) return 'modified';
  const changes = [q.isModified, q.isAdded, q.isDeleted, q.isIgnored];
  return q.isSourceControlled === true && changes.every((value) => value === false) ? 'clean' : 'unknown';
}

// Bind a UE 5.9 QueryStates row by its full filename, never by response order.
// An open file and an exclusive lock are independent observations.
function unrealState(q, filename, provider) {
  if (!samePath(q.filename, filename) || q.isValid !== true || q.isUnknown !== false) return null;
  const result = {
    local: localState(q),
    conflict: q.isConflicted === true ? 'conflicted' : q.isConflicted === false ? 'none' : 'unknown',
  };
  // UE 5.9 Git reports tracked files as checked out and always returns true for IsCurrent.
  if (provider === 'git') return result;
  if (q.isCheckedOutOther === true) {
    result.checkout = 'other';
    result.checkoutOwner = owner(q.checkedOutOther);
  } else if (q.isCheckedOutOther === false && typeof q.isCheckedOut === 'boolean') {
    result.checkout = q.isCheckedOut ? 'self' : 'none';
  }
  if (q.isSourceControlled === true && !q.isAdded) {
    result.revision = q.isCurrent === true ? 'current' : q.isCurrent === false ? 'outdated' : 'unknown';
  }
  return result;
}

function providerState(file, state, dir) {
  const unknown = { local: 'unknown', conflict: 'unknown', checkout: 'unknown' };
  if (file.status === 'unmanaged') {
    return {
      source: 'selection',
      freshness: 'not-required',
      local: 'unmanaged',
      conflict: 'not-required',
      checkout: 'not-required',
    };
  }
  // Neither local Git status nor QueryStates verifies an upstream revision. LFS locks are separate.
  if (file.provider === 'git') {
    unknown.checkout = 'unsupported';
    unknown.revision = 'unknown';
  }
  const porcelain = typeof state?.gitXY === 'string';
  const source = porcelain ? 'git-status' : state?.query ? 'QueryStates' : 'missing';
  const result = { source, freshness: freshness(state), ...unknown };
  if (result.freshness !== 'current') return result;
  if (porcelain && (file.provider !== 'git' || state.query)) return { ...result, freshness: 'mismatch' };
  const facts = porcelain
    ? gitState(state.gitXY)
    : unrealState(state.query ?? {}, path.resolve(dir, file.path), file.provider);
  return facts ? { ...result, ...facts } : { ...result, freshness: 'invalid' };
}

function lockState(file, lock, providerFreshness) {
  if (file.status === 'unmanaged')
    return { source: 'selection', state: 'not-required', freshness: 'not-required' };
  const source = ['policy', 'provider', 'git-lfs'].includes(lock?.source) ? lock.source : 'missing';
  const result = { source, freshness: freshness(lock), state: 'unknown' };
  if (source === 'provider' && providerFreshness === 'offline') return { ...result, freshness: 'offline' };
  if (result.freshness !== 'current' || source === 'missing') return result;
  if (source === 'git-lfs' && file.provider !== 'git') return { ...result, freshness: 'mismatch' };
  const valid = source === 'policy' ? ['unsupported', 'not-required'] : ['unlocked', 'self', 'other'];
  if (!valid.includes(lock.state)) return result;
  result.state = lock.state;
  if (lock.state === 'other') result.owner = owner(lock.owner);
  return result;
}

function editorState(file, editor) {
  if (!/\.(uasset|umap)$/i.test(file.path)) {
    return { source: 'file-type', state: 'not-required', freshness: 'not-required' };
  }
  const result = { source: 'editor', state: 'unknown', freshness: freshness(editor) };
  if (result.freshness === 'current' && typeof editor.dirty === 'boolean')
    result.state = editor.dirty ? 'unsaved' : 'clean';
  return result;
}

function attention(file, report) {
  const reasons = [];
  if (file.reason) reasons.push(file.reason);
  if (file.status === 'confirmed' && !file.root) reasons.push('Provider root unverified.');
  if (report.local !== 'clean') reasons.push('Local state ' + report.local + ' (' + report.freshness + ').');
  if (report.revision && report.revision !== 'current')
    reasons.push(
      file.provider === 'git' ? 'Git remote revision unknown.' : 'Provider revision ' + report.revision + '.',
    );
  if (report.editor.state === 'unsaved') reasons.push('Unsaved editor changes.');
  if (report.editor.state === 'unknown') reasons.push('Editor state unknown (' + report.editor.freshness + ').');
  if (report.conflict === 'conflicted') reasons.push('Unresolved conflict.');
  if (report.conflict === 'unknown') reasons.push('Conflict status unknown.');
  if (report.checkout === 'other') reasons.push('Checked out by another user.');
  if (report.checkout === 'unknown') reasons.push('Checkout status unknown.');
  if (report.lock.state === 'other') reasons.push('Locked by another user.');
  if (report.lock.state === 'unsupported') reasons.push('Lock verification unsupported.');
  if (report.lock.state === 'unknown') reasons.push('Lock status unknown (' + report.lock.freshness + ').');
  return reasons;
}

// Only include external packages explicitly linked to a requested edit. A clean map
// cannot stand in for an unknown set of external packages.
export function packageScope(input) {
  const links = new Map();
  const packages = input.externalPackages ?? {};
  for (const file of input.paths) {
    if (!Object.hasOwn(packages, file)) continue;
    const paths = packages[file];
    if (paths !== null && (!Array.isArray(paths) || paths.some((p) => typeof p !== 'string' || p === file)))
      throw Error('Expected external package paths or null for unknown coverage.');
    links.set(file, paths && [...new Set(paths)]);
  }
  return links;
}

export function projectRecords(project, evidence, workspace) {
  const records = new Map();
  if (workspace && !samePath(evidence?.workspace, workspace)) return records;
  if (samePath(evidence?.project, project) && Array.isArray(evidence.files)) {
    for (const row of evidence.files) {
      if (typeof row?.path !== 'string') continue;
      // Duplicate evidence is ambiguous. Do not silently choose the last owner.
      records.set(row.path, records.has(row.path) ? null : row);
    }
  }
  return records;
}

export function matchesFile(file, row) {
  return (
    file.status === 'confirmed' && file.root && row?.provider === file.provider && samePath(row.root, file.root)
  );
}

export function statusReport(selection, evidence, links) {
  const dir = path.dirname(selection.project);
  const records = projectRecords(selection.project, evidence);
  const reports = new Map();
  for (const file of selection.files) {
    const row = records.get(file.path);
    const bound = matchesFile(file, row);
    const report = providerState(file, bound ? row.state : null, dir);
    report.lock = lockState(file, bound ? row.lock : null, report.freshness);
    report.editor = editorState(file, file.status === 'unresolved' ? null : row?.editor);
    report.attention = attention(file, report);
    if (row === null) report.attention.push('Duplicate file evidence.');
    if (row && file.status === 'confirmed' && !bound) report.attention.push('Provider or workspace mismatch.');
    reports.set(file.path, report);
  }
  for (const [target, paths] of links) {
    const report = reports.get(target);
    if (!paths) {
      report.attention.push('External package coverage unknown.');
      continue;
    }
    report.affectedBy = paths.filter((p) => reports.get(p).attention.length > 0);
    if (report.affectedBy.length) report.attention.push('Review the affected external packages before this edit.');
  }
  const files = selection.files.map((file) => ({ ...file, report: reports.get(file.path) }));
  return { ...selection, readOnly: true, files };
}
