// Presentation only. Keep full identities in the target index and raw values in JSON.
const cell=x=>String(x).replace(/[\r\n]+/g,' ').replace(/[&<>|*_[\]\\`]/g,ch=>'&#'+ch.charCodeAt(0)+';');
const code=x=>'`'+String(x).replace(/[\r\n`|]/g,' ')+'`';
export function display(value) {
  if (typeof value==='boolean') return value?'On':'Off';
  if (typeof value==='string') return value.startsWith('/')?code(value):cell(value);
  if (Array.isArray(value)) return value.map(display).join(', ');
  if (value && typeof value==='object')
    return Object.entries(value).map(([k,v])=>cell(k)+' '+display(v)).join(', ');
  return value===null || value===undefined ? 'Unknown' : String(value);
}

export function markdown(report,preservation) {
  const {targets,observations,coverage,totals,groups}=report;
  const short=new Map(targets.map((t,i)=>[t.component,'T'+(i+1)]));
  const active=Object.values(coverage).filter(c=>Object.values(c).some(Boolean)).length;
  const unique=groups.reduce((n,g)=>n+g.findings.length,0);
  const title = ({ selected: 'Selected actors', 'static meshes': 'Static meshes',
    lighting: 'Lighting', foliage: 'Foliage' })[report.scope] || 'Loaded level';
  const out=['# '+title+' • Level optimization','',
    '**'+unique+' grouped '+(unique===1?'finding':'findings')+'** from '+totals.match+
    (totals.match===1?' match':' matches')+' across '+targets.length+
    (targets.length===1?' component. ':' components. ')+
    active+' of '+Object.keys(coverage).length+' checks had targets in this scope.','',
    '| Observations | Matched | Clear | Unknown | Inapplicable |',
    '|---:|---:|---:|---:|---:|',
    '| '+[observations.length,totals.match,totals.clear,totals.unknown,totals['n/a']].join(' | ')+' |','',
    'These are configuration settings. No frame time or memory cost was measured.',''];
  if (preservation?.unchanged) out.push('The editor state, selection, '+preservation.trackedPackages+
    ' tracked package flags and '+preservation.trackedFiles+' tracked files were unchanged. '+
    'The map '+code(preservation.world)+(preservation.worldDirty?' was already dirty.':' stayed clean.'),'');
  if (!targets.length) out.push('No supported components in this scope.','');
  if (totals.unknown) {
    out.push('## Incomplete readings','');
    for(const o of observations) if(o.state==='unknown')
      out.push('- '+short.get(o.component)+' • '+o.id+' • '+cell(o.label));
    out.push('');
  }
  if (unique) out.push('## Findings','');
  appendFindings(out,groups,short);
  appendTargets(out,targets,short);
  out.push('','## Check coverage','',
    'Zero observations mean the scope contained no target for that check. Inapplicable entries have a target that does not support the setting.','',
    '| Check | Setting | Match | Clear | Unknown | Inapplicable |','|---|---|---:|---:|---:|---:|');
  for(const [id,count] of Object.entries(coverage)) {
    const example=observations.find(o=>o.id===id);
    out.push('| '+[id,example?cell(example.label):'No target',count.match,count.clear,count.unknown,count['n/a']].join(' | ')+' |');
  }
  return out.join('\n')+'\n';
}

function appendFindings(out,groups,short) {
  for(const group of groups) {
    if (!group.findings.length) continue;
    const heading=group.asset?group.asset.split('.').at(-1):group.targets[0].label;
    out.push('### '+cell(heading),'');
    if (group.asset) out.push(code(group.asset),'');
    out.push('| Setting | Observed value | Target and check |','|---|---|---|');
    for (const f of group.findings) {
      const sources=f.sources.map(s=>short.get(s.component)+' · '+s.id).join(', ');
      out.push('| '+cell(f.label)+' | '+display(f.value)+' | '+sources+' |');
    }
    out.push('');
  }
}

function appendTargets(out,targets,short) {
  if (targets.length) out.push('## Target index','');
  for (const t of targets) {
    out.push('- **'+short.get(t.component)+' • '+cell(t.label)+'**'+
      (t.instances?' ('+t.instances+(t.instances===1?' instance)':' instances)'):''),
      '  - Actor '+code(t.actor),'  - Component '+code(t.component));
    if (t.type) out.push('  - Foliage type '+code(t.type));
    if (t.asset) out.push('  - Mesh '+code(t.asset));
  }
}
