// Configuration filters only. No simulation, scene changes or asset loads.
const modes = ['Static','Stationary','Movable'];
const boolean = value => typeof value === 'boolean';
const assigned = value => value === null ? false :
  typeof value?.refPath === 'string' && /^\/[^\s]+/.test(value.refPath) ? true : undefined;

function changedChannels(channels) {
  const values = [channels?.bChannel0,channels?.bChannel1,channels?.bChannel2];
  return values.every(boolean) ? !values[0] || values[1] || values[2] : undefined;
}

export function evaluate(kind, data, {castShadows=true, mobility='Movable'}={}) {
  if (!['local','directional','sky'].includes(kind)) throw TypeError('Unknown light kind');
  if (!boolean(castShadows) || !modes.includes(mobility)) throw TypeError('Invalid lighting filter');
  const local = kind==='local';
  const direct = kind!=='sky';
  const result = [];
  function check(id,label,field,match,applies=true) {
    const state = !applies ? 'n/a' : !boolean(match) ? 'unknown' : match ? 'match' : 'clear';
    result.push({id,label,state,value:applies ? data[field] ?? null : null});
  }
  // Only local lights use a configurable distance and expose IES profiles.
  check('L01','No max draw distance','maxDrawDistance',
    Number.isFinite(data.maxDrawDistance) ? data.maxDrawDistance<=0 : undefined,local);
  check('L02','Nondefault lighting channels','lightingChannels',
    changedChannels(data.lightingChannels),direct);
  check('L03','Cast shadows '+(castShadows?'enabled':'disabled'),'castShadows',
    boolean(data.castShadows) ? data.castShadows===castShadows : undefined);
  check('L04',mobility+' light','mobility',
    modes.includes(data.mobility) ? data.mobility===mobility : undefined);
  check('L05','Light function assigned','lightFunctionMaterial',assigned(data.lightFunctionMaterial),direct);
  check('L06','IES profile assigned','iESTexture',assigned(data.iESTexture),local);
  check('L07','Affects world disabled','bAffectsWorld',
    boolean(data.bAffectsWorld) ? !data.bAffectsWorld : undefined);
  check('L08','Visibility disabled','bVisible',boolean(data.bVisible) ? !data.bVisible : undefined);
  return result;
}
