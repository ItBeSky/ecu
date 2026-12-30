// Read one loaded snapshot. For selected-only requests, filter before any component reads.
import { loadedMeshes,inspect } from './ue-static-meshes.mjs';
import { loadedLights,inspectLights } from './ue-lighting.mjs';
import { loadedFoliage,inspectFoliage } from './ue-foliage.mjs';
import { selectionPaths } from './reporting.mjs';

export const inventoryReads=[loadedMeshes,...loadedLights,loadedFoliage];

export async function collect(batch,inventory,{selection,readPaint,readLinks,lightFilters,foliageFilters}={}) {
  const selected=selectionPaths(selection);
  if (inventory.length!==inventoryReads.length || !inventory.every(Array.isArray))
    throw Error('Incomplete loaded inventory');
  const [meshActors,direct,sky,owners]=inventory.map(group=>group.filter(actor=>
    !actor.bActorIsEditorOnly && (!selected || selected.has(actor.actorPath))));
  const links=owners.length ? await readLinks?.(owners) : [];
  if (!Array.isArray(links)) throw Error('Incomplete foliage coverage. Verified type links required.');
  const meshes=await inspect(batch,meshActors,readPaint);
  const lights=await inspectLights(batch,[direct,sky],lightFilters);
  const foliage=await inspectFoliage(batch,owners,links,foliageFilters);
  return {meshes,lights,foliage};
}
