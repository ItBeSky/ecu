import { createHash } from 'node:crypto';

// BatchLab Evidence/run.json, preview.before and preview.plan.rows[1].
// SHA-256 of that report: 698627e9f2425558218b5e2627fb3d96ad5bb5dd1d4f8b728c40518dc84cf2cd.
// Use package paths as keys. The historical run copied contexts and did not rename any action.
const from = '/Game/Input/Actions/IA_MouseLook';
const to = '/Game/Input/Actions/IA_MouseLook_V6';
const owner = '/Game/Input/IMC_MouseLook';
const sibling = '/Game/BatchOld/IMC_Default';
const files = Object.freeze({
  [sibling]: '09a5d39f7186a75ac4b793e0e67c138ae7fa53a1df8b27a629ea07a2dc5ab8e6',
  '/Game/Input/IMC_Default': '133bda6567aaeea1aae05c03597345e4b1d9ef24d868a0275203b3203a7aae98',
  [owner]: '6a00157cd520edcf0b037d7091bfe188fa6eb7c48465f695981f7cbe5fb4cc80',
  '/Game/Input/Actions/IA_Jump': '73c14789fee45a6e1eff57f3304a0bafee23790cc8ea6a6a5bf0056e75d7b3e4',
  '/Game/Input/Actions/IA_Look': '0d4a2cb59db11a0a080834e1b292207e530b8df217446afb46e382d9fa12f5a9',
  [from]: '2901132a04ceb384e2693107b8f5455de48b7c325d6cc5ce07556c6425c19f48',
  '/Game/Input/Actions/IA_Move': '85567b9d91ffd9f7106c3062557a6fa864a791233380353f63eb563470985add',
});

export const plan = Object.freeze({ from, to, owner, sibling, key: 'Mouse2D', files });

// Everything below is synthetic. Hashes stand for test payloads, never saved UE packages.
const sampleHash = (label) =>
  createHash('sha256')
    .update('offline V6: ' + label)
    .digest('hex');

export function renameFixture() {
  const rename = { operation: 'rename', from, to };
  const occupied = { ...files, [to]: sampleHash('unrelated occupant') };
  const changed = { ...files, [to]: sampleHash('renamed action'), [owner]: sampleHash('updated context') };
  delete changed[from];
  const snapshot = (inventory, object, dependency) => ({
    files: { ...inventory },
    dirty: [],
    asset: { object, type: 'InputAction' },
    context: {
      package: owner,
      type: 'InputMappingContext',
      hardReferences: [dependency],
      mappings: [[object, 'Mouse2D']],
    },
  });
  const original = () => snapshot(files, '/Game/Input/Actions/IA_MouseLook.IA_MouseLook', from);
  return {
    preview: { ...original(), pending: [{ ...rename }], writes: [] },
    // Separate branch after the destination appeared. Setup is outside the attempted apply.
    conflict: { before: { ...occupied }, after: { ...occupied }, status: 'blocked', writes: [], dirty: [] },
    // Return to the clean preview for the successful branch.
    steps: [
      {
        stage: 'apply',
        session: 'editor-1',
        before: { ...files },
        writes: [rename, { operation: 'save', package: to }, { operation: 'save', package: owner }],
        files: { ...changed },
        dirty: [],
      },
      {
        stage: 'reload',
        session: 'editor-2',
        ...snapshot(changed, '/Game/Input/Actions/IA_MouseLook_V6.IA_MouseLook_V6', to),
        oldPath: { status: 'absent' },
        writes: [],
      },
      { stage: 'repeat', request: { ...rename }, files: { ...changed }, dirty: [], pending: [], writes: [] },
      {
        stage: 'restore',
        session: 'editor-3',
        method: 'snapshot',
        before: { ...changed },
        ...original(),
        destination: { status: 'absent' },
        writes: [],
      },
    ],
  };
}
