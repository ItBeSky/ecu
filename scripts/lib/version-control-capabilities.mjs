// Inventory supplied capabilities only. This module has no provider or MCP transport.
import { readEngineAssociation } from './uproject.mjs';
import { matchesFile, projectRecords } from './version-control-status.mjs';

const ue59 = /^5\.9(?:\.\d+)?$/;
const toolset = 'SourceControl.SourceControlHelpers.';

// The UE 5.9 toolset is shared even when a provider has no worker for an operation.
// Keep the engine's access mode separate from what the project permits.
const common = {
  Read: [
    'QueryProvider',
    'QueryStates',
    'QueryHistory',
    'GetAssetSourceControlState',
    'ListAssetRevisions',
    'ValidateChanges',
    'LoadAssetRevision',
  ],
  Write: ['Add', 'Download', 'Resolve', 'RevertUnchanged'],
  Execute: ['Delete', 'Revert', 'SubmitChanges'],
};
const changelists = {
  Read: ['ListChangelists', 'GetChangelistFiles', 'ValidateChangelist'],
  Write: ['CreateChangelist', 'MoveFilesToChangelist', 'EditChangelistDescription'],
  Execute: ['SubmitChangelist'],
};
const lore = {
  Read: ['ListBranches', 'QueryBranch', 'ListSubmittedChangelists'],
  Write: ['CreateBranch', 'PushBranch', 'RestoreBranch', 'Sync', 'ResolveComplete', 'ResolveMine'],
  Execute: ['DeleteBranch', 'SwitchBranch', 'MergeBranch', 'ResolveTheirs', 'RestoreAsLatest'],
};

// Normalized capability labels, never commands, paths or arguments from a client.
const nativeClients = new Map([
  [
    'git',
    { provider: 'git', reads: ['status', 'history'], changes: ['add', 'commit', 'push', 'delete', 'revert'] },
  ],
  ['git-lfs', { provider: 'git', reads: ['locks'], changes: ['lock', 'unlock'] }],
  [
    'lore',
    {
      provider: 'lore',
      reads: ['status', 'history', 'locks'],
      changes: ['checkout', 'lock', 'unlock', 'add', 'commit', 'push', 'sync', 'revert'],
    },
  ],
  [
    'p4',
    {
      provider: 'perforce',
      reads: ['status', 'history'],
      changes: ['checkout', 'add', 'delete', 'revert', 'submit', 'sync', 'lock', 'unlock'],
    },
  ],
  [
    'svn',
    {
      provider: 'svn',
      reads: ['status', 'history'],
      // Unreal checkout for a single tracked SVN file acquires its lock.
      changes: ['checkout', 'lock', 'unlock', 'add', 'delete', 'revert', 'commit', 'sync'],
    },
  ],
  [
    'cm',
    {
      provider: 'plastic',
      reads: ['status', 'history', 'locks'],
      changes: ['checkout', 'add', 'delete', 'revert', 'submit', 'sync', 'unlock'],
    },
  ],
]);

function blocked(reason) {
  return { route: null, reads: [], changes: [], reason };
}

function inventory(route, reads, changes) {
  if (!reads.length && !changes.length) return blocked('No matching verified tools.');
  return { ...route, reads: reads.sort(), changes: changes.sort() };
}

function editorGroups(provider, checkoutSupported) {
  const groups = [common];
  if (provider !== 'git') groups.push({ Read: ['GetCheckedOutAssets'] });
  if (provider === 'perforce' || provider === 'plastic') groups.push(changelists);
  if (['perforce', 'plastic', 'lore'].includes(provider)) groups.push({ Read: ['QueryChangelistDetails'] });
  if (provider === 'perforce' || provider === 'lore')
    groups.push({
      Read: ['QueryWorkspaceRevision', 'QueryChangedFiles', 'QueryFileLocations', 'QueryRevisionOrder'],
    });
  // The shared Sync tool requires SyncPreview, which only Lore registers in this build.
  if (provider === 'lore') groups.push(lore);
  if (provider !== 'git' && checkoutSupported === true) groups.push({ Write: ['CheckOut'] });
  return groups;
}

function editorCapabilities(provider, connection, input) {
  const { instance, engineVersion, query, tools, checkoutSupported } = connection;
  if (typeof instance !== 'string' || !instance.trim() || instance !== input.editorInstance)
    return blocked('Missing or mismatched editor instance.');
  if (typeof engineVersion !== 'string' || !ue59.test(engineVersion) || input.evidence.editorProvider !== provider)
    return blocked('UE 5.9 or active provider mismatch.');
  if (query?.Enabled !== 'Yes' || query.Connected !== 'Yes') return blocked('Provider disabled or disconnected.');
  if (!tools || typeof tools !== 'object' || Array.isArray(tools)) return blocked('Missing MCP schemas.');
  const groups = editorGroups(provider, checkoutSupported);
  const matching = (mode) =>
    groups.flatMap((group) => group[mode] ?? []).filter((name) => tools[toolset + name] === mode);
  return inventory({ route: 'unreal-mcp' }, matching('Read'), [...matching('Write'), ...matching('Execute')]);
}

function nativeCapabilities(provider, connection) {
  const { client, available, operations } = connection;
  const supported = nativeClients.get(client);
  if (supported?.provider !== provider || available !== true || !Array.isArray(operations))
    return blocked('Native client unavailable or mismatched.');
  const observed = new Set(operations);
  const match = (name) => observed.has(name);
  return inventory({ route: 'native', client }, supported.reads.filter(match), supported.changes.filter(match));
}

function select(file, row, input, association) {
  if (!matchesFile(file, row)) return blocked('Missing, ambiguous or mismatched workspace evidence.');
  const c = row.connection;
  if (c?.freshness !== 'current' || c.error || c.available === false || c.connected === false)
    return blocked('Missing, stale or failed connection evidence.');
  if (c.restricted !== false || c.authorized !== true) return blocked('Restricted or unapproved connection.');
  // Custom engine builds may have a GUID association. Require independent 5.9 evidence in that case.
  if (/^\d+\./.test(association) && !ue59.test(association)) return blocked('Project is outside UE 5.9.');
  if (c.via === 'unreal-mcp') return editorCapabilities(file.provider, c, input);
  const version = c.engineVersion ?? association;
  if (c.via === 'native' && typeof version === 'string' && ue59.test(version))
    return nativeCapabilities(file.provider, c);
  return blocked('Unverified connection type or engine version.');
}

export function capabilityReport(selection, input) {
  const records = projectRecords(selection.project, input.evidence, selection.workspace);
  const association = readEngineAssociation(selection.project);
  const files = selection.files.map((file) => ({
    ...file,
    capabilities: select(file, records.get(file.path), input, association),
  }));
  return { ...selection, readOnly: true, files };
}
