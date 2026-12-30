import { evaluate } from './lighting.mjs';

// ASkyLight derives from AInfo, so an ALight query alone would miss it.
export const loadedLights = ['Light','SkyLight'].map(type=>['Level.FindActors',{
  filter:{bLoadedOnly:true,actorType:{refPath:'/Script/Engine.'+type}}
}]);

const base = ['mobility','castShadows','bAffectsWorld','bVisible'];
const direct = [...base,'lightingChannels','lightFunctionMaterial'];
const fields = {sky:base, directional:direct, local:[...direct,'maxDrawDistance','iESTexture']};
const componentTypes = {sky:'SkyLightComponent',directional:'DirectionalLightComponent',local:'LocalLightComponent'};

function lightKind(nativeClass) {
  switch (nativeClass?.refPath) {
    case '/Script/Engine.SkyLight': return 'sky';
    case '/Script/Engine.DirectionalLight': return 'directional';
    case '/Script/Engine.PointLight':
    case '/Script/Engine.SpotLight':
    case '/Script/Engine.RectLight': return 'local';
    default: throw Error('Unrecognized light class. Cannot determine applicable fields.');
  }
}

// Accept only the two current loadedLights responses. The batch reader returns ordered
// returnValue entries and stops on any editor error or refused operation.
export async function inspectLights(batch,inventory,filters={}) {
  if (inventory.length!==2 || !inventory.every(Array.isArray)) throw Error('Incomplete light inventory');
  const actors=inventory.flat().filter(a=>!a.bActorIsEditorOnly);
  if (!actors.length) return [];
  const requests=actors.map(a=>{
    const kind=lightKind(a.nativeClass);
    if (!a.actorPath?.startsWith('/')) throw Error('Missing actor path');
    return ['Actor.GetComponents',{actor:{refPath:a.actorPath},bIncludeEditorOnly:false,
      componentType:{refPath:'/Script/Engine.'+componentTypes[kind]}}];
  });
  const groups=await batch(requests);
  const rows=actors.flatMap((a,i)=>{
    const components=groups[i];
    if (!Array.isArray(components) || !components.length) throw Error('Missing light component '+a.actorPath);
    return components.map(c=>{
      if (!c?.refPath?.startsWith(a.actorPath+'.')) throw Error('Unexpected component owner');
      return {actor:a.actorPath,label:a.label,component:c.refPath,kind:lightKind(a.nativeClass)};
    });
  });
  const values=await batch(rows.map(row=>['Object.GetProperties',{
    instance:{refPath:row.component},properties:fields[row.kind]
  }]));
  return rows.map((row,i)=>{
    const data=typeof values[i]==='string' ? JSON.parse(values[i]) : values[i];
    if (!data || typeof data!=='object' || Array.isArray(data)) throw Error('Missing light properties');
    return {...row,checks:evaluate(row.kind,data,filters)};
  });
}
