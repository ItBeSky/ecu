// UE 5.9 read-only adapter. The caller supplies current, verified type/component links.
// Never infer the foliage type from a mesh name, a display label or array order.
import { isDeepStrictEqual } from 'node:util';
import { evaluate } from './foliage.mjs';

export const loadedFoliage=['Level.FindActors',{
  filter:{bLoadedOnly:true,actorType:{refPath:'/Script/Foliage.InstancedFoliageActor'}}
}];
const common=['mobility','castShadow','bCastShadowAsTwoSided','bOverrideLightMapRes',
  'overriddenLightMapRes','bodyInstance.collisionEnabled','lightingChannels','overrideMaterials'];
const typeFields=['mesh','cullDistance.max','naniteOverrideMaterials',...common];
const componentFields=['staticMesh','instanceEndCullDistance','bDisallowNanite',...common];
const props=(refPath,properties)=>['Object.GetProperties',{instance:{refPath},properties}];
const ref=value=>value===null ? null : value?.refPath;
const refs=items=>Array.isArray(items) ? items.map(ref) : undefined;
function decode(value) {
  const data=typeof value==='string' ? JSON.parse(value) : value;
  if (!data || typeof data!=='object' || Array.isArray(data)) throw Error('Missing foliage property data');
  return data;
}

async function readAsset(batch,refPath) {
  const mesh={refPath};
  const [lodCount,naniteData,names]=await batch([
    ['StaticMesh.GetLodCount',{mesh}],['StaticMesh.IsNaniteMesh',{mesh}],['StaticMesh.GetMaterialSlots',{mesh}]
  ]);
  const keys=['naniteSettings.bEnabled'];
  if (Array.isArray(names)) names.forEach((_,i)=>{
    keys.push('staticMaterials['+i+'].materialInterface','staticMaterials['+i+'].materialSlotName');
  });
  const fields={};
  for(let start=0;start<keys.length;start+=25) {
    const [value]=await batch([props(refPath,keys.slice(start,start+25))]);
    Object.assign(fields,decode(value));
  }
  const slots=Array.isArray(names) ? names.map((name,i)=>{
    const prefix='staticMaterials['+i+'].';
    return fields[prefix+'materialSlotName']===name ? ref(fields[prefix+'materialInterface']) : undefined;
  }) : undefined;
  return {lodCount,naniteData,nanite:fields['naniteSettings.bEnabled'],slots};
}

function normalize(type,component,link) {
  const mesh=ref(type.mesh);
  if (mesh!==link.source || ref(component.staticMesh)!==link.componentMesh ||
      mesh!==link.componentMesh || (mesh!==null && !mesh?.startsWith('/')))
    throw Error('Cannot confirm the current foliage mesh');
  // Treat mismatched type and component evidence as an unresolved setting.
  const shared=(name,other=name)=>isDeepStrictEqual(type[name],component[other]) ? type[name] : undefined;
  const ch=shared('lightingChannels');
  return {mesh,cullMax:shared('cullDistance.max','instanceEndCullDistance'),
    channels:[ch?.bChannel0,ch?.bChannel1,ch?.bChannel2],mobility:shared('mobility'),
    castShadow:shared('castShadow'),twoSided:shared('bCastShadowAsTwoSided'),
    disallowNanite:component.bDisallowNanite,overrideLightmap:shared('bOverrideLightMapRes'),
    resolution:shared('overriddenLightMapRes'),collision:shared('bodyInstance.collisionEnabled'),
    overrides:refs(shared('overrideMaterials')),naniteOverrides:refs(type.naniteOverrideMaterials)};
}

export async function inspectFoliage(batch,actors,links,filters={}) {
  const components=new Set();
  const assets=new Map(),results=[];
  for(const actor of actors) {
    if (actor.bActorIsEditorOnly) continue;
    const owner=actor.actorPath;
    if (!owner?.startsWith('/') || actor.nativeClass?.refPath!=='/Script/Foliage.InstancedFoliageActor')
      throw Error('Unexpected foliage owner');
    const [loaded]=await batch([['Actor.GetComponents',{actor:{refPath:owner},bIncludeEditorOnly:false,
      componentType:{refPath:'/Script/Foliage.FoliageInstancedStaticMeshComponent'}}]]);
    for(const comp of loaded) {
      const path=ref(comp);
      const matches=links.filter(l=>l.owner===owner && l.component===path);
      if (!path?.startsWith(owner+'.') || matches.length!==1 || components.has(path))
        throw Error('Missing or ambiguous foliage type link');
      const [link]=matches;
      if (!link.type?.startsWith('/') || !Number.isSafeInteger(link.instances) || link.instances<1)
        throw Error('Unverified foliage type or instance count');
      components.add(path);
      const [t,c]=await batch([props(link.type,typeFields),props(path,componentFields)]);
      const typeProperties=decode(t),componentProperties=decode(c);
      const values=normalize(typeProperties,componentProperties,link);
      const mesh=values.mesh;
      if (mesh && !assets.has(mesh)) assets.set(mesh,await readAsset(batch,mesh));
      const input={...values,...assets.get(mesh)};
      results.push({link,typeProperties,componentProperties,input,checks:evaluate(input,filters)});
    }
  }
  if (components.size!==links.length) throw Error('Unmatched foliage component');
  return results;
}
