// Combine current category results without editing editor data or the source rows.
import { isDeepStrictEqual } from 'node:util';
export { markdown } from './report-markdown.mjs';

const categories=[['meshes','SM',20],['lights','L',8],['foliage','F',12]];
const rules=categories.map(([name,prefix,count])=>[name,
  Array.from({length:count},(_,i)=>prefix+String(i+1).padStart(2,'0'))]);
const counts=()=>({match:0,clear:0,unknown:0,'n/a':0});
// Equivalent settings may share a line only within the same asset and at the same value.
// Every line retains the original category, actor and component for each occurrence.
const equivalent={F01:'SM01',F03:'SM03',F04:'SM04',F05:'SM17',F06:'SM05',
  F07:'SM09',F09:'SM08',F12:'SM16'};
const path=p=>typeof p==='string' && p.startsWith('/');

export function selectionPaths(selection) {
  if (selection===undefined) return null;
  if (!Array.isArray(selection) || selection.some(s=>!path(s?.refPath))) throw Error('Invalid actor selection');
  return new Set(selection.map(s=>s.refPath));
}

function identify(category,row) {
  const {actor,component,label}=category==='meshes'?row.input:
    category==='lights'?row:{actor:row.link.owner,component:row.link.component,label:row.link.label};
  if (!path(actor) || !component?.startsWith(actor+'.')) throw Error('Unverified actor or component');
  const asset=path(row.input?.mesh)?row.input.mesh:null;
  return {category,actor,component,label:label||actor.split('.').at(-1),asset,
    ...(row.link?{type:row.link.type,instances:row.link.instances}:{})};
}

function indexChecks(observations,ids,totals,component) {
  const checks=new Map();
  for (const check of observations) {
    if (!ids.includes(check.id) || !Object.hasOwn(totals,check.state)) throw Error('Unexpected check '+check.id);
    if (checks.has(check.id) && !isDeepStrictEqual(checks.get(check.id),check))
      throw Error('Conflicting observations for '+component+' '+check.id);
    checks.set(check.id,check);
  }
  return checks;
}

export function combine(scan,selection) {
  const selected=selectionPaths(selection);
  const coverage={},totals=counts(),observations=[],targets=[],groups=[];
  const seen=new Map(),byKey=new Map();
  for (const [category,ids] of rules) {
    const rows=scan[category];
    if (!Array.isArray(rows)) throw Error('Missing category '+category);
    for (const id of ids) coverage[id]=counts();
    for (const row of rows) {
      const target=identify(category,row);
      const {actor,component,asset}=target;
      if (selected && !selected.has(actor)) continue;
      const checks=indexChecks(row.checks,ids,totals,component);
      const identity={target,checks};
      if (seen.has(component)) {
        if (!isDeepStrictEqual(seen.get(component),identity)) throw Error('Conflicting component '+component);
        continue;
      }
      seen.set(component,identity);
      targets.push(target);
      const key=asset?'asset:'+asset:'actor:'+actor;
      if (!byKey.has(key)) {
        const group={asset,targets:[],findings:[]};
        byKey.set(key,group);
        groups.push(group);
      }
      const group=byKey.get(key);
      group.targets.push(target);
      for (const id of ids) {
        const {label,state,value}=checks.get(id)??{label:'Unavailable reading',state:'unknown',value:null};
        observations.push({actor,component,id,label,state,value});
        coverage[id][state]++;
        totals[state]++;
        if(state!=='match') continue;
        const rule=equivalent[id]??id;
        let finding=group.findings.find(f=>f.rule===rule && isDeepStrictEqual(f.value,value));
        if(!finding) {
          finding={rule,label,value,sources:[]};
          group.findings.push(finding);
        }
        finding.sources.push({id,actor,component});
      }
    }
  }
  return {scope:selected?'selected':'loaded',coverage,totals,targets,observations,groups};
}

// Snapshot evidence must be present on both sides. A previously dirty map is valid.
export function verifyPreservation(before,after) {
  for(const key of ['world','level','playing','selection','selectedAssets','openAssets','modes',
    'assets','inventory','foliage','files']) {
    if(before?.[key]===undefined || !isDeepStrictEqual(before[key],after?.[key]))
      throw Error('Missing or changed evidence for '+key);
  }
  if(!before.files?.length || before.playing!==false || !before.world?.world ||
     !Array.isArray(before.selection) || !before.assets || !before.inventory)
    throw Error('Incomplete editor snapshot');
  return {unchanged:true,trackedFiles:before.files.length,world:before.world.world,
    worldDirty:before.world.worldDirty,trackedPackages:Object.keys(before.assets).length};
}
