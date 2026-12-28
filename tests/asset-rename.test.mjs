import assert from 'node:assert/strict';
import test from 'node:test';
import { verifyAssetRename } from '../quality/asset-rename.mjs';
import { plan, renameFixture } from './fixtures/asset-rename.mjs';

test('accepts an untouched conflict and one verified rename on a separate clean branch', () => {
  assert.doesNotThrow(() => verifyAssetRename(plan, renameFixture()));
});

function rejects(name, alter, reason) {
  test(name, () => {
    const report = renameFixture();
    alter(report);
    assert.throws(() => verifyAssetRename(plan, report), reason);
  });
}

rejects(
  'rejects a second preview target',
  ({ preview }) => {
    preview.pending.push({ operation: 'rename', from: plan.sibling, to: plan.to });
  },
  /preview target/,
);

rejects(
  'rejects a write even if the conflict left identical bytes',
  ({ conflict }) => {
    conflict.writes.push({ operation: 'save', package: plan.owner });
  },
  /conflict writes/,
);

rejects(
  'requires an occupied destination in the conflict control',
  ({ conflict }) => {
    delete conflict.before[plan.to];
    delete conflict.after[plan.to];
  },
  /occupant/,
);

rejects(
  'rejects an overwritten occupant',
  ({ conflict }) => {
    conflict.after[plan.to] = plan.files[plan.from];
  },
  /conflict inventory/,
);

rejects(
  'rechecks the approved inventory before any writes',
  ({ steps }) => {
    steps[0].before[plan.from] = plan.files[plan.sibling];
  },
  /preflight/,
);

rejects(
  'rejects a copy operation even with plausible output',
  ({ steps }) => {
    steps[0].writes[0].operation = 'copy';
  },
  /apply writes/,
);

rejects(
  'rejects a copy labelled rename when the original remains',
  ({ steps }) => {
    for (const step of steps.slice(0, 3)) step.files[plan.from] = plan.files[plan.from];
  },
  /apply inventory/,
);

rejects(
  'rejects an extra save even if bytes match',
  ({ steps }) => {
    steps[0].writes.push({ operation: 'save', package: plan.sibling });
  },
  /apply writes/,
);

rejects(
  'rejects an undeclared sibling change',
  ({ steps }) => {
    steps[0].files[plan.sibling] = plan.files[plan.owner];
  },
  /apply inventory/,
);

rejects(
  'requires a saved owner update',
  ({ steps }) => {
    steps[0].files[plan.owner] = plan.files[plan.owner];
  },
  /owner unchanged/,
);

rejects(
  'requires evidence from a fresh session',
  ({ steps }) => {
    steps[1].session = steps[0].session;
  },
  /fresh session/,
);

rejects(
  'rejects an unexpected redirector without allowing cleanup',
  ({ steps }) => {
    steps[1].oldPath = { status: 'redirector', target: plan.to };
  },
  /old path/,
);

rejects(
  'checks destination object identity after reload',
  ({ steps }) => {
    steps[1].asset.object = plan.to + '.IA_MouseLook';
  },
  /reload asset/,
);

rejects(
  'checks registry dependencies independently of loaded mappings',
  ({ steps }) => {
    steps[1].context.hardReferences = [plan.from];
  },
  /reload context/,
);

rejects(
  'rejects a stale loaded action with correct registry evidence',
  ({ preview, steps }) => {
    steps[1].context.mappings = preview.context.mappings;
  },
  /reload context/,
);

rejects(
  'rejects a changed input key',
  ({ steps }) => {
    steps[1].context.mappings[0][1] = 'MouseX';
  },
  /reload context/,
);

rejects(
  'rejects dirty packages on reload',
  ({ steps }) => {
    steps[1].dirty.push(plan.owner);
  },
  /dirty packages/,
);

rejects(
  'requires the same request on the second preview',
  ({ steps }) => {
    steps[2].request.from = plan.sibling;
  },
  /repeat request/,
);

rejects(
  'rejects a pending operation on repeat',
  ({ preview, steps }) => {
    steps[2].pending = preview.pending;
  },
  /repeat pending/,
);

rejects(
  'rejects a silent write on repeat',
  ({ steps }) => {
    steps[2].writes.push({ operation: 'save', package: plan.to });
  },
  /repeat writes/,
);

rejects(
  'requires repeat before recovery',
  ({ steps }) => {
    [steps[2], steps[3]] = [steps[3], steps[2]];
  },
  /stage order/,
);

rejects(
  'rejects recovery from a different starting state',
  ({ preview, steps }) => {
    steps[3].before = preview.files;
  },
  /restore input/,
);

rejects(
  'rejects undo as proof of snapshot recovery',
  ({ steps }) => {
    steps[3].method = 'undo';
  },
  /restore method/,
);

rejects(
  'requires original bytes and no residual destination after recovery',
  ({ steps }) => {
    steps[3].files[plan.to] = steps[0].files[plan.to];
  },
  /restore inventory/,
);

rejects(
  'requires the original reference after recovery',
  ({ steps }) => {
    steps[3].context = steps[1].context;
  },
  /restore context/,
);
