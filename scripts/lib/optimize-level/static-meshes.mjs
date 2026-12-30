// Phase 2. Pure configuration predicates over one loaded static mesh component.
// Missing evidence is undefined. Only a verified null reference means unassigned.
const knownBool = value => typeof value === 'boolean';
const validPath = value => typeof value === 'string' && value.startsWith('/') && value.length > 1;
const isList = (v, test) => Array.isArray(v) && v.length === 3 && [0,1,2].every(i => test(v[i]));
const modes = new Set(['NoCollision','QueryOnly','PhysicsOnly','QueryAndPhysics','ProbeOnly','QueryAndProbe']);

function materialSlots({slots, overrides}) {
  if (!Array.isArray(slots) || !Array.isArray(overrides)) return {};
  // Null override entries are holes. Never collapse the two arrays or compare display names.
  const resolved = Array.from(slots, (base, i) => {
    const ref = i >= overrides.length || overrides[i] === null ? base : overrides[i];
    return validPath(ref) || ref === null ? ref : undefined;
  });
  const byPath = new Map(), missing = [];
  resolved.forEach((ref, i) => {
    if (ref === null) missing.push(i);
    if (!validPath(ref)) return;
    if (!byPath.has(ref)) byPath.set(ref, []);
    byPath.get(ref).push(i);
  });
  const duplicates = [...byPath].filter(([,indices]) => indices.length > 1);
  const complete = !resolved.includes(undefined);
  return {
    duplicates, missing,
    repeated: duplicates.length ? true : complete ? false : undefined,
    unassigned: missing.length ? true : complete ? false : undefined
  };
}

function hasOverride(overrides) {
  if (!Array.isArray(overrides)) return undefined;
  if (overrides.some(validPath)) return true;
  return overrides.every(x => x === null) ? false : undefined;
}

function meshSettings(r) {
  const asset = validPath(r.mesh);
  const absent = r.mesh === null;
  const slots = asset ? materialSlots(r) : {};
  const noSlots = asset && Array.isArray(r.slots) && !r.slots.length;
  const single = asset && Number.isSafeInteger(r.lodCount) && r.lodCount > 0
    ? r.lodCount === 1 : undefined;
  const nanite = asset && knownBool(r.nanite) ? r.nanite : undefined;
  return { asset, absent, slots, noSlots, single, nanite };
}

export function evaluate(r) {
  const results = [];
  const { asset, absent, slots, noSlots, single, nanite } = meshSettings(r);
  const hidden = r.actorHidden === true || r.hiddenInGame === true ? true :
    (r.actorHidden === false && r.hiddenInGame === false ? false : undefined);
  function check(id, label, match, value, skip = false) {
    const state = skip ? 'n/a' : !knownBool(match) ? 'unknown' : match ? 'match' : 'clear';
    results.push({id, label, state, value:skip ? null : value ?? null});
  }
  check('SM01','No additional built LODs',single,r.lodCount,absent);
  check('SM02','One built LOD and Nanite off',
    knownBool(single) && knownBool(nanite) ? single && !nanite : undefined,
    {lodCount:r.lodCount,nanite},absent);
  check('SM03','Nondefault lighting channels',
    isList(r.channels,knownBool) ? !r.channels[0] || r.channels[1] || r.channels[2] : undefined,r.channels);
  check('SM04','Movable mesh',
    ['Static','Stationary','Movable'].includes(r.mobility) ? r.mobility === 'Movable' : undefined,r.mobility);
  check('SM05','Nanite enabled on asset',nanite,
    {configured:nanite,built:r.naniteData,disallowed:r.disallowNanite},absent);
  check('SM06','Simulate physics',r.simulatePhysics,r.simulatePhysics);
  check('SM07','Custom depth pass',r.customDepth,r.customDepth);
  check('SM08','Lightmap override',r.overrideResolution,{enabled:r.overrideResolution,resolution:r.resolution});
  check('SM09','Two-sided shadows',r.twoSided,r.twoSided);
  check('SM10','Repeated material across slots',slots.repeated,slots.duplicates,absent || noSlots);
  check('SM11','Instance vertex colours',r.painted,r.painted,absent);
  check('SM12','Unassigned mesh',absent ? true : asset ? false : undefined,r.mesh);
  check('SM13','Unassigned effective material',slots.unassigned,slots.missing,absent || noSlots);
  check('SM14','Local material override',hasOverride(r.overrides),r.overrides);
  check('SM15','Non-unit actor scale',
    isList(r.scale,Number.isFinite) ? r.scale.some(n=>Math.abs(n-1)>1e-4) : undefined,r.scale);
  check('SM16','Configured collision enabled',
    modes.has(r.collision) ? r.collision !== 'NoCollision' : undefined,r.collision);
  check('SM17','Cast shadow',r.castShadow,r.castShadow);
  check('SM18','Hidden in game',hidden,{actor:r.actorHidden,component:r.hiddenInGame});
  check('SM19','Receive decals',r.decals,r.decals);
  check('SM20','Can affect navigation',r.navigation,r.navigation);
  return results;
}
