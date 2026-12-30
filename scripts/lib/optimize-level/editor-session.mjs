// Optional host adapter. Only the host supplies a verified native MCP connection.
// No command line entry, editor discovery, token persistence, or write from report data.
import { evaluate } from './static-meshes.mjs';
import { evaluate as evaluateLight } from './lighting.mjs';
import { buildPreview } from './preview.mjs';

const validId = (id) => typeof id === 'string' && /^(?!0{32}$)[0-9A-F]{32}$/.test(id);
const unavailable = (reason) => ({ status: 'unavailable', reason });
const refused = (reason) => ({ status: 'refused', reason });
const lightCheck = (id) => id === 'L01' || id === 'L03';
const shadowFields = ['dynamicShadows', 'staticShadows', 'volumetricShadow', 'deepShadow'];
const sameTarget = (a, b) =>
  ['session', 'pid', 'world', 'level', 'actor', 'actorGuid', 'component', 'package', 'check', 'property'].every(
    (key) => a[key] && a[key] === b[key],
  ) &&
  (lightCheck(a.check)
    ? [
        'maxDistanceFadeRange',
        'scale',
        'legacyFade',
        'lightGuid',
        'originalLightGuid',
        'intensity',
        'radius',
        'mobility',
        'bVisible',
        'bAffectsWorld',
      ].every((k) => a[k] === b[k]) &&
      (a.check === 'L01'
        ? a.castShadows === b.castShadows
        : ['maxDrawDistance', 'rayMode', ...shadowFields].every((k) => a[k] === b[k]))
    : a.mesh && a.mesh === b.mesh);
const exactDistance = (n) => Number.isFinite(n) && n > 0 && n === Math.fround(n);
const validLight = (row) =>
  (row.check === 'L01'
    ? row.property === 'MaxDrawDistance'
    : row.property === 'CastShadows' &&
      Number.isFinite(row.maxDrawDistance) &&
      Number.isInteger(row.rayMode) &&
      shadowFields.every((key) => typeof row[key] === 'boolean')) &&
  row.mobility === 'Movable' &&
  row.bVisible === true &&
  row.bAffectsWorld === true &&
  Number.isFinite(row.maxDistanceFadeRange) &&
  row.maxDistanceFadeRange >= 0 &&
  Number.isFinite(row.scale) &&
  row.scale > 0 &&
  typeof row.legacyFade === 'boolean' &&
  typeof row.castShadows === 'boolean' &&
  row.intensity > 0 &&
  row.radius > 0 &&
  row.lightGuid === '0'.repeat(32) &&
  row.originalLightGuid === '0'.repeat(32);
function validMesh(row) {
  switch (row.check) {
    case 'SM19':
      return row.property === 'bReceivesDecals';
    case 'SM09':
      return (
        row.property === 'bCastShadowAsTwoSided' &&
        row.castShadow === true &&
        row.dynamic === true &&
        row.closed === true &&
        row.on === row.twoSided
      );
    case 'SM17':
      return (
        row.property === 'CastShadow' &&
        row.dynamic === true &&
        row.hiddenShadow === false &&
        row.staticShadow === false &&
        row.baked === false &&
        typeof row.twoSided === 'boolean' &&
        row.on === row.castShadow
      );
    default:
      return false;
  }
}

const valid = (row) =>
  validId(row?.session) &&
  validId(row.actorGuid) &&
  row.selected &&
  !row.assetDirty &&
  (lightCheck(row.check) ? validLight(row) : row.mesh && validMesh(row)) &&
  row.component?.startsWith(row.actor + '.') &&
  row.package?.startsWith('/Game/') &&
  row.world &&
  row.level &&
  row.pid > 0;

// Preview and restored receipts must show the original value. Applied receipts must show the proposal.
function matchesValue(row, original, distance) {
  if (row.check === 'L01') return row.maxDrawDistance === (original ? 0 : distance);
  return (row.check === 'L03' ? row.castShadows : row.on) === original;
}

function validPreview(row, checkId, distance) {
  return (
    valid(row) &&
    row.check === checkId &&
    validId(row.reference) &&
    row.dirty === false &&
    matchesValue(row, true, distance) &&
    row.proposed === (checkId === 'L01' ? distance : false)
  );
}

function matchesProposal(row, finding) {
  return (
    finding?.proposed === row.proposed && finding.package === row.package && finding.property === row.property
  );
}

function validReceipt(reply, source, undo) {
  return (
    valid(reply) &&
    sameTarget(source, reply) &&
    (source.check !== 'SM17' || source.twoSided === reply.twoSided) &&
    reply.status === (undo ? 'restored' : 'applied') &&
    matchesValue(reply, undo, source.proposed) &&
    reply.dirty === !undo &&
    validId(reply.transaction) &&
    (undo ? reply.transaction === source.transaction : reply.top === reply.transaction)
  );
}

async function lightProposal(row, native) {
  const { component, actor, proposed } = row;
  const properties = [
    'maxDrawDistance',
    'maxDistanceFadeRange',
    'mobility',
    'bVisible',
    'bAffectsWorld',
    'castShadows',
  ];
  const current = await native('GetProperties', { instance: { refPath: component }, properties });
  if (properties.some((key) => current?.[key] !== row[key])) return null;
  const observations = evaluateLight('local', current)
    .filter((item) => [row.check, 'L04', 'L07', 'L08'].includes(item.id))
    .map((item) => ({ ...item, component }));
  const target = { component, actor, category: 'lights' };
  const hints = { package: row.package, maxDistanceFadeRange: current.maxDistanceFadeRange };
  if (row.check === 'L01') hints.maxDrawDistance = proposed;
  return buildPreview(
    { groups: [{ targets: [target] }], observations },
    { meshes: [], lights: [{ component, kind: 'local' }] },
    { [component]: hints },
  ).findings.find((item) => item.id === row.check);
}

async function proposal(row, native) {
  const { component, actor, mesh: asset, check } = row;
  const shadow = check === 'SM09' || check === 'SM17';
  const current = await native('GetProperties', {
    instance: { refPath: component },
    properties: shadow
      ? ['bCastShadowAsTwoSided', 'castShadow', 'mobility', 'staticMesh']
      : ['bReceivesDecals', 'mobility', 'staticMesh'],
  });
  if (current?.mobility !== 'Movable' || current.staticMesh?.refPath !== asset) return null;
  if (shadow) {
    if (current.castShadow !== true || current.bCastShadowAsTwoSided !== row.twoSided) return null;
  } else if (current.bReceivesDecals !== true) return null;
  const observations = evaluate({
    mesh: asset,
    mobility: current.mobility,
    decals: current.bReceivesDecals,
    twoSided: current.bCastShadowAsTwoSided,
    castShadow: current.castShadow,
  })
    .filter((item) => item.id === check || item.id === 'SM04' || (shadow && item.id === 'SM17'))
    .map((item) => ({ ...item, component }));
  const target = { component, actor, asset, category: 'meshes' };
  return buildPreview(
    { groups: [{ targets: [target] }], observations },
    { meshes: [], lights: [] },
    { [component]: { package: row.package } },
  ).findings.find((item) => item.id === check);
}

export function createEditorSession(native) {
  let bound, receipt, request;
  let stopped = false;
  let busy = false;
  const inspect = (requestId = '') =>
    native ? native('InspectChange', { requestId }) : Promise.resolve(unavailable('No compatible UE 5.9 toolset'));
  const idle = () => native && !stopped && !busy && !request;

  async function preview(checkId, intent = {}) {
    if (!idle() || receipt || !['SM19', 'SM09', 'SM17', 'L01', 'L03'].includes(checkId))
      return unavailable('No eligible editor session');
    bound = undefined;
    const distanceEdit = checkId === 'L01';
    const distance = intent?.maxDrawDistance;
    if (checkId === 'L03' && distance !== undefined) return unavailable('L03 does not accept a distance');
    if (distanceEdit && !exactDistance(distance))
      return unavailable('Supply an exact positive distance in UE units');
    if (checkId === 'SM17' && intent?.decorative !== true)
      return unavailable('Confirm decorative intent for this caster');
    busy = true;
    try {
      const row = distanceEdit
        ? await native('PreviewLightDistance', { distance })
        : await native('PreviewSelected', { checkId });
      if (row?.status !== 'preview') return unavailable(row?.reason);
      if (!validPreview(row, checkId, distance)) return unavailable('Invalid live preview');
      const finding = lightCheck(checkId) ? await lightProposal(row, native) : await proposal(row, native);
      if (!matchesProposal(row, finding)) return unavailable('Inconsistent live evidence');
      bound = { ...row, ...finding };
      return structuredClone(bound);
    } finally {
      busy = false;
    }
  }

  async function submit(undo, id) {
    const source = undo ? receipt : bound;
    if (!idle() || !source || !validId(id) || id !== (undo ? source.transaction : source.reference))
      return refused('No matching live preview or receipt');
    busy = true;
    bound = undefined;
    receipt = undefined;
    stopped = true;
    try {
      const reply = undo
        ? await native('UndoChange', { transaction: id })
        : await native('ApplyChange', { reference: id });
      if (reply?.status === 'refused') {
        stopped = false;
        return reply;
      }
      if (reply?.status !== 'pending' || !validId(reply.requestId) || !sameTarget(source, reply))
        throw Error('Unknown request outcome. Inspect once and do not retry.');
      request = { undo, source, id: reply.requestId };
      stopped = false;
      return structuredClone(reply);
    } finally {
      busy = false;
    }
  }

  async function result(id) {
    if (busy || stopped || !request || request.id !== id) return refused('Unknown confirmation');
    const { undo, source } = request;
    busy = true;
    stopped = true;
    try {
      const reply = await inspect(id);
      if (reply?.requestId !== id || source.session !== reply.session)
        throw Error('Confirmation identity changed. Stop.');
      if (reply.status === 'pending') {
        stopped = false;
        return reply;
      }
      request = undefined;
      if (reply.status === 'refused') {
        stopped = false;
        return reply;
      }
      if (!validReceipt(reply, source, undo)) throw Error('Unverified change. Inspect once and do not retry.');
      if (!undo) receipt = structuredClone(reply);
      stopped = false;
      return reply;
    } finally {
      busy = false;
    }
  }

  return { inspect, preview, apply: (id) => submit(false, id), undo: (id) => submit(true, id), result };
}
