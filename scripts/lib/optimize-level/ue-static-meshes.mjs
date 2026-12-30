// UE 5.9. The caller supplies ordered, read-only tool results, with returnValue unwrapped.
// A failed call stops the batch. Missing fields remain unknown, never defaults.
import { evaluate } from './static-meshes.mjs';

export const loadedMeshes = ['Level.FindActors', {
  filter: { bLoadedOnly:true, actorType:{refPath:'/Script/Engine.StaticMeshActor'} }
}];

const fields = [
  'staticMesh','bDisallowNanite','bOverrideLightMapRes','overriddenLightMapRes',
  'overrideMaterials','bReceivesDecals','castShadow','bCastShadowAsTwoSided',
  'bRenderCustomDepth','lightingChannels','bodyInstance.bSimulatePhysics',
  'bodyInstance.collisionEnabled','bHiddenInGame','mobility','bCanEverAffectNavigation'
];
const reference = obj => obj === null ? null : obj?.refPath;
const properties = (refPath, keys) => ['Object.GetProperties',{instance:{refPath},properties:keys}];
const decode = value => typeof value === 'string' ? JSON.parse(value) : value;
const pathOf = ref => typeof ref === 'string' && ref.startsWith('/');

async function readAsset(batch, refPath) {
  const mesh = {refPath};
  const [lodCount,naniteData,names] = await batch([
    ['StaticMesh.GetLodCount',{mesh}], ['StaticMesh.IsNaniteMesh',{mesh}],
    ['StaticMesh.GetMaterialSlots',{mesh}]
  ]);
  const keys = ['naniteSettings.bEnabled'];
  if (Array.isArray(names)) names.forEach((_,i) => {
    keys.push('staticMaterials['+i+'].materialInterface','staticMaterials['+i+'].materialSlotName');
  });
  const meta = {};
  for (let i=0; i<keys.length; i+=25) {
    const [raw] = await batch([properties(refPath,keys.slice(i,i+25))]);
    Object.assign(meta,decode(raw));
  }
  const slots = Array.isArray(names) ? names.map((name,i) => {
    const key = 'staticMaterials['+i+'].';
    return name === meta[key+'materialSlotName'] ? reference(meta[key+'materialInterface']) : undefined;
  }) : undefined;
  return {lodCount,naniteData,nanite:meta['naniteSettings.bEnabled'],slots};
}

// actors must be the current loadedMeshes response. No path supplied by a label or a prompt.
export async function inspect(batch, actors, readPaint) {
  const assets = new Map(), rows = [];
  for (const actor of actors) {
    if (actor.bActorIsEditorOnly) continue;
    const path = actor.actorPath;
    if (!pathOf(path)) throw Error('Missing loaded actor path');
    const [components,transform,flags] = await batch([
      ['Actor.GetComponents',{actor:{refPath:path},bIncludeEditorOnly:false,
        componentType:{refPath:'/Script/Engine.StaticMeshComponent'}}],
      ['Actor.GetActorTransform',{actor:{refPath:path}}], properties(path,['bHidden'])
    ]);
    for (const comp of components) {
      const component = reference(comp);
      if (!component?.startsWith(path+'.')) throw Error('Unexpected component owner');
      const [raw] = await batch([properties(component,fields)]);
      const c = decode(raw), mesh = reference(c.staticMesh);
      if (pathOf(mesh) && !assets.has(mesh)) assets.set(mesh,await readAsset(batch,mesh));
      rows.push({actor:path,label:actor.label,component,mesh,...assets.get(mesh),
        scale:['x','y','z'].map(k=>transform?.scale3D?.[k]),
        actorHidden:decode(flags)?.bHidden, hiddenInGame:c.bHiddenInGame,
        channels:[0,1,2].map(k=>c.lightingChannels?.['bChannel'+k]),
        mobility:c.mobility,disallowNanite:c.bDisallowNanite,
        simulatePhysics:c['bodyInstance.bSimulatePhysics'],collision:c['bodyInstance.collisionEnabled'],
        customDepth:c.bRenderCustomDepth,overrideResolution:c.bOverrideLightMapRes,
        resolution:c.overriddenLightMapRes,twoSided:c.bCastShadowAsTwoSided,
        overrides:Array.isArray(c.overrideMaterials) ? c.overrideMaterials.map(reference) : undefined,
        castShadow:c.castShadow,decals:c.bReceivesDecals,navigation:c.bCanEverAffectNavigation});
    }
  }
  const paths = rows.filter(row=>pathOf(row.mesh)).map(row=>row.component);
  const paint = paths.length && readPaint ? await readPaint(paths) : {};
  return rows.map(row => {
    const input = {...row,painted:paint?.[row.component]};
    return {input,checks:evaluate(input)};
  });
}
