import assert from 'node:assert/strict';
import { parseFrontmatter } from '../scripts/lib/targets/text.mjs';

export function checkPackagingDiagnosis(source) {
  const { data, body } = parseFrontmatter(source);
  assert.match(data.description, /packaging.*cook.*read-only/i);
  assert.match(body, /failed UAT run.*Diagnose an existing run.*build-and-test\.md/i);
  assert.match(body, /missing package.*Trace a missing asset.*engine-practices\.md/i);
  assert.match(body, /only the supplied records.*unknowns/i);
  assert.match(body, /stop before.*discovery.*changes.*cache.*rebuild.*cook.*launch.*retry/i);
  assert.match(body, /existing build without a failed UAT run.*missing-asset diagnosis/i);
}

export function checkAssetTracing(guide) {
  const section = guide.split('### Trace a missing asset')[1]?.split('\n## ')[0];
  assert.ok(section, 'missing scoped asset guidance');
  const opening = section.trimStart().split('\n\n')[0];
  assert.match(opening, /failed cook.*UAT exit code.*first missing package.*\bCOOK\b/i);
  assert.match(opening, /cause.*archive.*launch.*unverified.*separately/i);
  assert.match(opening, /absent record.*cannot.*skipped/i);
  const inventory = section.split('\n').find(line => /only editor discovery/i.test(line));
  assert.match(inventory, /packaged build.*first ask for.*package inventory/i);
  assert.match(inventory, /platform.*build.*long package name.*(?:request|question)/i);
  for (const check of [
    /row struct.*row (?:key|name)/i, /primary asset ID.*bundle/i, /registry.*(?:cannot|does not).*ship/i,
    /empty.*cannot rule out.*broken reference/i, /cook.*stag.*mount/i,
    /HasLoadCompleted.*null/i, /callback.*(?:owner|consumer).*request/i,
    /GetMetadataTags.*load/i, /never.*switch maps/i, /last confirmed.*first (?:missing|failed)/i,
  ]) assert.match(section, check);
}
