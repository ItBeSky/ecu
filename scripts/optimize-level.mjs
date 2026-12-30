#!/usr/bin/env node
// Pure evidence adapter. Native editor access stays with the host's approved MCP connection.
// Read a single JSON object from stdin. Never discover a project or execute supplied operations.
import { isDeepStrictEqual } from 'node:util';
import { collect, inventoryReads } from './lib/optimize-level/ue-reporting.mjs';
import { buildPreview, previewMarkdown } from './lib/optimize-level/preview.mjs';
import { combine, markdown, selectionPaths, verifyPreservation } from './lib/optimize-level/reporting.mjs';

const scopes = new Map([
  ['all', [0, 1, 2, 3]], ['selected', [0, 1, 2, 3]],
  ['static meshes', [0]], ['lighting', [1, 2]], ['foliage', [3]],
]);

class MissingReads extends Error {
  constructor(requests) {
    super('Incomplete evidence');
    this.requests = requests;
  }
}

// Exact argument matching keeps different actors, properties and scopes separate.
// Return missing requests to the caller. Never dispatch them or guess an absent value.
function recordedBatch(reads) {
  if (!Array.isArray(reads)) throw Error('Expected a list of read results');
  return requests => {
    const missing = [];
    const results = requests.map(([name, args]) => {
      const matches = reads.filter(r => Array.isArray(r) && r[0] === name && isDeepStrictEqual(r[1], args));
      if (!matches.length) missing.push([name, args]);
      if (matches.some(r => r.length !== 3 || !isDeepStrictEqual(r[2], matches[0][2])))
        throw Error('Incomplete or conflicting evidence for ' + name);
      return matches[0]?.[2];
    });
    if (missing.length) throw new MissingReads(missing);
    return results;
  };
}

async function inspect(input, showPreview) {
  const { scope = 'all', reads = [], links, paint, lightFilters, foliageFilters } = input;
  if (!scopes.has(scope)) throw Error('Unknown level scope');
  const selection = scope === 'selected' ? input.selection : undefined;
  if (scope === 'selected' && selection === undefined) throw Error('Selected scope requires current actor references');
  const empty = selectionPaths(selection)?.size === 0;
  const indices = empty ? [] : scopes.get(scope);
  const batch = recordedBatch(reads);
  const inventory = inventoryReads.map(() => []);
  const replies = batch(indices.map(i => inventoryReads[i]));
  indices.forEach((index, i) => { inventory[index] = replies[i]; });
  const scan = await collect(batch, inventory, {
    selection, lightFilters, foliageFilters,
    readPaint: paths => Object.fromEntries(paths.map(p => [p, paint?.[p]])),
    readLinks: owners => {
      const paths = new Set(owners.map(o => o.actorPath));
      const chosen = links?.filter(link => paths.has(link.owner));
      if (!chosen || owners.some(o => !chosen.some(link => link.owner === o.actorPath)))
        throw Error('Incomplete foliage coverage. Supply verified type and component links.');
      return chosen;
    },
  });
  const report = combine(scan, selection);
  if (scope !== 'all') report.scope = scope;
  const state = input.before || input.after ? verifyPreservation(input.before, input.after) : undefined;
  const result = { status: report.totals.unknown ? 'partial' : 'complete', report, preservation: state,
    markdown: markdown(report, state) };
  if (showPreview) {
    result.preview = buildPreview(report, scan, input.previewContext);
    result.markdown += previewMarkdown(report, result.preview);
  }
  return result;
}

async function main() {
  const args = process.argv.slice(2);
  if (new Set(args).size !== args.length || args.some(arg => !['--json', '--preview'].includes(arg)))
    throw Error('Usage: node optimize-level.mjs [--json] [--preview] < evidence.json');
  let source = '';
  for await (const chunk of process.stdin.setEncoding('utf8')) source += chunk;
  const input = JSON.parse(source.replace(/^\uFEFF/, ''));
  if (!input || Array.isArray(input) || typeof input !== 'object') throw Error('Expected an evidence object');
  const result = await inspect(input, args.includes('--preview'));
  process.stdout.write(args.includes('--json') ? JSON.stringify(result) + '\n' : result.markdown);
}

main().catch(error => {
  if (error instanceof MissingReads) {
    process.stdout.write(JSON.stringify({ status: 'incomplete', requests: error.requests }) + '\n');
  } else {
    console.error(error.message);
    process.exitCode = 1;
  }
});
