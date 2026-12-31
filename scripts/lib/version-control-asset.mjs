// Plan a single new package. No editor, provider commands or write operations.
import path from 'node:path';
import { readJsonFile } from './uproject.mjs';

const base = { readOnly: true, executed: false, destination: null, question: null };
const stop = (reason, question = null) => ({
  ...base,
  decision: question ? 'clarify' : 'unresolved',
  reason,
  question,
});

function hostReference(project, references) {
  // Only assess package names supplied by the caller. Asset binaries are never opened.
  const modules = (readJsonFile(project).Modules ?? []).map((m) => m.Name.toLowerCase());
  return references.some((name) => {
    const [, mount, subject] = name.toLowerCase().split('/');
    return mount === 'game' || (mount === 'script' && modules.includes(subject));
  });
}

function pluginConstraint(project, descriptor, references) {
  try {
    const plugin = readJsonFile(path.join(path.dirname(project), descriptor));
    if (plugin.CanContainContent !== true) return 'The selected plugin does not declare content support.';
    if (hostReference(project, references))
      return 'A reusable plugin asset depends on host content or a project module.';
  } catch {
    return 'Could not verify the project and plugin descriptors.';
  }
}

function validateProposal({ plugin, path: file, references = [], scope }) {
  if (typeof file !== 'string' || !/^(?:[A-Za-z0-9_]+\/)*[A-Za-z0-9_]+\.(?:uasset|umap)$/.test(file))
    return stop('Use a literal package filename relative to Content, without a mount point.');
  if (
    scope !== 'project' &&
    (typeof plugin !== 'string' || !/^Plugins\/(?:[A-Za-z0-9_-]+\/)+[A-Za-z0-9_]+\.uplugin$/.test(plugin))
  )
    return stop('Identify one project-relative plugin descriptor.');
  if (
    !Array.isArray(references) ||
    !references.every((r) => typeof r === 'string' && /^\/(?:[A-Za-z0-9_]+\/)+[A-Za-z0-9_]+$/.test(r))
  )
    return stop('Supply referenced Unreal package names only.');
}

function clarifyPurpose({ purpose, scope }, name, stem, project) {
  if (scope === 'project') return;
  const host = path.basename(project, path.extname(project));
  if (scope !== 'reusable') {
    return stop(
      'Asset ownership is unclear.',
      'Should ' + path.posix.basename(stem) + ' be reusable in ' + name + ' or specific to ' + host + '?',
    );
  }
  if (!['development', 'both'].includes(purpose)) {
    if (purpose === 'consumer' || purpose === 'demo')
      return stop(
        'This project consumes the plugin.',
        'Which development checkout should own this reusable asset?',
      );
    return stop(
      'Plugin purpose is unclear.',
      'Is ' + host + ' used to develop ' + name + ', consume it, or both?',
    );
  }
  if (/^(game|engine|script)$/i.test(name)) return stop('The proposed plugin mount is ambiguous.');
}

function checkOwnership(files, question) {
  const owner = files[0];
  for (const row of files) {
    if (row.status === 'unresolved' || (row.status === 'confirmed' && !row.root))
      return stop(row.reason ?? 'Unverified repository root.', question);
    if (row.provider !== owner.provider || row.root !== owner.root)
      return stop('The plugin descriptor and content have different owners.');
  }
}

export function planAsset(input, project, select) {
  if (input.declined) return stop('Selection declined.');
  if (!input.asset || ['paths', 'operation', 'approval'].some((key) => Object.hasOwn(input, key)))
    return stop('Supply one asset proposal without file operations or approvals.');
  const invalid = validateProposal(input.asset);
  if (invalid) return invalid;
  const { plugin, path: file, scope, references = [] } = input.asset;
  const name = scope === 'project' ? 'Game' : path.posix.basename(plugin, '.uplugin');
  const stem = file.slice(0, file.lastIndexOf('.'));
  const questionForUser = clarifyPurpose(input.asset, name, stem, project);
  if (questionForUser) return questionForUser;

  const reusable = scope === 'reusable';
  const folder = reusable ? path.posix.dirname(plugin) + '/Content/' : 'Content/';
  const target = folder + file;
  // Reuse the same path guards and explicit exclusions as ordinary selection.
  const { files, question } = select(reusable ? [plugin, target] : [target]);
  const ownershipIssue = checkOwnership(files, question);
  if (ownershipIssue) return ownershipIssue;
  const owner = files[0];
  if (reusable) {
    const problem = pluginConstraint(project, plugin, references);
    if (problem) return stop(problem);
  }
  return {
    ...base,
    decision: 'planned',
    reason: reusable ? 'Reusable content belongs to the plugin.' : 'Project-specific content belongs to the host.',
    destination: {
      package: '/' + name + '/' + stem,
      path: target,
      provider: owner.provider,
      root: owner.root ?? null,
    },
  };
}
