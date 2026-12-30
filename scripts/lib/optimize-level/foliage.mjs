// Pure read-only filters over a foliage type and its matched component.
const bool = v => typeof v==='boolean';
const path = v => typeof v==='string' && /^\/[^\s]+$/.test(v);
const modes = ['Static','Stationary','Movable'];
const collisionModes = ['NoCollision','QueryOnly','PhysicsOnly','QueryAndPhysics','ProbeOnly','QueryAndProbe'];
const flag = (value,filter) => bool(value) ? value===filter : undefined;

// Keep slot indices stable. An explicit null override inherits the original material.
// Unreadable entries stay unknown, even when other slots have valid assignments.
function resolve(slots,overrides) {
  return Array.from(slots,(base,i)=>{
    const ref=i>=overrides.length || overrides[i]===null ? base : overrides[i];
    return path(ref) || ref===null ? ref : undefined;
  });
}

function materials(r) {
  if (!path(r.mesh) || !Array.isArray(r.slots) || !Array.isArray(r.overrides)) return {};
  const standard=resolve(r.slots,r.overrides);
  const sets={standard};
  let complete=true;
  if (r.nanite===true && r.disallowNanite!==true) {
    if (!Array.isArray(r.naniteOverrides) || !bool(r.disallowNanite)) complete=false;
    else if (r.naniteOverrides.length) sets.nanite=resolve(standard,r.naniteOverrides);
  }
  const duplicates={},missing={};
  for (const [name,values] of Object.entries(sets)) {
    const indices=new Map();
    missing[name]=[];
    values.forEach((ref,i)=>{
      if (ref===null) missing[name].push(i);
      else if (ref===undefined) complete=false;
      else {
        if (!indices.has(ref)) indices.set(ref,[]);
        indices.get(ref).push(i);
      }
    });
    duplicates[name]=[...indices].filter(([,group])=>group.length>1)
      .map(([path,indices])=>({path,indices}));
  }
  const found = lists => Object.values(lists).some(list=>list.length>0) ? true : complete ? false : undefined;
  return {duplicates,missing,repeated:found(duplicates),unassigned:found(missing)};
}

function validatedFilters({mobility='Movable',castShadow=true,nanite=true,twoSided=true,collision=true}) {
  if (!modes.includes(mobility) || ![castShadow,nanite,twoSided,collision].every(bool))
    throw TypeError('Invalid foliage filter');
  return {mobility,castShadow,nanite,twoSided,collision};
}

function nondefaultChannels(channels) {
  const valid=Array.isArray(channels) && channels.length===3 && [0,1,2].every(i=>bool(channels[i]));
  return valid ? !channels[0] || channels[1] || channels[2] : undefined;
}

export function evaluate(r,filters={}) {
  const {mobility,castShadow,nanite,twoSided,collision}=validatedFilters(filters);
  const checks=[];
  const mesh=path(r.mesh);
  const absent=r.mesh===null;
  const noSlots=absent || (mesh && Array.isArray(r.slots) && !r.slots.length);
  const channels=r.channels;
  const slots=materials(r);
  function check(id,label,hit,value,skip=false) {
    const state=skip?'n/a':!bool(hit)?'unknown':hit?'match':'clear';
    checks.push({id,label,state,value:skip?null:value??null});
  }
  const mode=enabled=>enabled?'enabled':'disabled';
  check('F01','No additional built LODs',
    mesh && Number.isSafeInteger(r.lodCount) && r.lodCount>0 ? r.lodCount===1 : undefined,r.lodCount,absent);
  check('F02','No max cull distance',
    Number.isSafeInteger(r.cullMax) && r.cullMax>=0 ? r.cullMax===0 : undefined,r.cullMax);
  check('F03','Nondefault lighting channels',nondefaultChannels(channels),channels);
  check('F04',mobility+' foliage',modes.includes(r.mobility)?r.mobility===mobility:undefined,r.mobility);
  check('F05','Cast shadow '+mode(castShadow),flag(r.castShadow,castShadow),r.castShadow);
  check('F06','Asset Nanite '+mode(nanite),mesh?flag(r.nanite,nanite):undefined,
    {configured:r.nanite,built:r.naniteData,disallowed:r.disallowNanite},absent);
  check('F07','Two-sided shadows '+mode(twoSided),flag(r.twoSided,twoSided),r.twoSided);
  check('F08','Repeated material across slots',slots.repeated,slots.duplicates,noSlots);
  check('F09','Lightmap resolution override',r.overrideLightmap,
    {enabled:r.overrideLightmap,resolution:r.resolution});
  check('F10','Unassigned mesh',absent?true:mesh?false:undefined,r.mesh);
  check('F11','Unassigned effective material',slots.unassigned,slots.missing,noSlots);
  check('F12','Collision '+mode(collision),
    collisionModes.includes(r.collision)?(r.collision!=='NoCollision')===collision:undefined,r.collision);
  return checks;
}
