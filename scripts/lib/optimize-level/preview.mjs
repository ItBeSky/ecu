// A decision describes a rule's review policy, never permission to edit a target.
import { display } from './report-markdown.mjs';

const report = review => ({ decision: 'report', review });
const preview = review => ({ decision: 'preview', review });
const candidate = (property, review) => ({ decision: 'candidate', property, review });
const rules = {
  SM01: report('Choose LODs against the mesh geometry and visual targets.'),
  SM02: report('Review Nanite suitability and LODs for every asset user.'),
  SM03: preview('A new mask can disconnect the mesh from its lights. Review all pairings.'),
  SM04: report('Mobility affects motion, attachments, streaming and baked lighting.'),
  SM05: report('Separate built data and local overrides from asset settings shared by every user.'),
  SM06: report('Physics may drive attachments, gameplay or replication.'),
  SM07: preview('Disabling custom depth can break outlines, stencil masks or post-processing.'),
  SM08: preview('A different lightmap resolution changes detail and may require a lighting rebuild.'),
  SM09: candidate('bCastShadowAsTwoSided', 'Confirm a closed mesh. Check both sides for light leaks.'),
  SM10: report('Repeated slots may preserve section IDs and material order.'),
  SM11: report('Vertex paint is authored content. Preserve it.'),
  SM12: report('An unassigned mesh can be an intentional placeholder.'),
  SM13: report('Preserve null and inherited slots until the correct material is known.'),
  SM14: preview('An inherited slot will follow future changes to the base material.'),
  SM15: report('Resetting scale changes geometry, attachments and collision.'),
  SM16: report('Collision affects movement, traces, overlaps and physics.'),
  SM17: candidate('CastShadow', 'Confirm a decorative caster with no baked or hidden shadow dependency. Check two-sided shadows.'),
  SM18: report('Actor and component hiding serve different purposes. Preserve intentional hiding.'),
  SM19: candidate('bReceivesDecals', 'Projected markings could disappear. Confirm decorative use and check other mesh users.'),
  SM20: report('Changing navigation can alter AI routes and require regeneration.'),
  L01: candidate('MaxDrawDistance', 'Check near, fade and far views for popping. Preserve distance scaling and fade range.'),
  L02: preview('Changing channels can disconnect receivers. Review the paired meshes.'),
  L03: candidate('CastShadows', 'Confirm the effect on nearby receivers and preserve other shadow settings.'),
  L04: report('Mobility changes baked lighting and runtime behavior.'),
  L05: preview('Removing a light function can eliminate projected or animated effects.'),
  L06: preview('Removing an IES profile can change both shape and brightness.'),
  L07: report('A light can be disabled intentionally. Changing Affects World can invalidate lighting.'),
  L08: preview('Review child visibility, state drivers and Affects World before revealing a light.'),
  F01: report('Additional LODs require rebuilding the shared source mesh.'),
  F02: preview('Review scaling, material fade and Nanite applicability to avoid popping.'),
  F03: preview('Review lighting pairings for every owner of this foliage type.'),
  F04: report('Changing mobility can rebuild instances and affect their lighting.'),
  F05: preview('Shadow changes affect the whole type. Inspect affected views and instance counts.'),
  F06: report('Distinguish shared mesh settings, built Nanite data and component overrides.'),
  F07: preview('Check thin leaves, shadow state and backlighting across the type.'),
  F08: report('Preserve standard and Nanite material slot mappings.'),
  F09: preview('Review cluster size and lighting rebuild implications for all instances.'),
  F10: report('An empty type does not identify a replacement mesh or justify deletion.'),
  F11: report('Preserve inherited and Nanite-specific material references.'),
  F12: report('Collision affects gameplay, movement and traces across instances.'),
};

const need = requires => ({ proposed: null, requires });
const suggest = proposed => ({ proposed, requires: 'Confirm visual intent and dependencies.' });
const path = value => typeof value === 'string' && /^\/[^\s]+$/.test(value);
const positiveInt = n => Number.isSafeInteger(n) && n > 0;

function meshCandidate(id, values, target) {
  if (!target.asset || values.SM04 !== 'Movable') return need('Requires an assigned, movable mesh.');
  if (id === 'SM09' && values.SM17 !== true) return need('Requires active shadow casting.');
  return values[id] === true ? suggest(false) : need('Requires an enabled setting.');
}

function lightCandidate(id, values, kind, context) {
  if (kind !== 'local' || values.L04 !== 'Movable') return need('Requires a movable point, spot or rect light.');
  if (values.L07 !== true || values.L08 !== true) return need('Requires a visible light affecting the world.');
  if (id === 'L03') return values.L03 === true ? suggest(false) : need('Shadows are already off.');
  const { maxDrawDistance: distance, maxDistanceFadeRange: fade } = context;
  if (!Number.isFinite(distance) || distance <= 0) return need('Supply a positive draw distance in UE units.');
  if (!Number.isFinite(fade) || fade < 0 || fade > distance) return need('Verify a compatible existing fade range.');
  return suggest(distance);
}

function channelMask(observed, context) {
  const { channels, pairingsReviewed } = context;
  if (pairingsReviewed !== true || !Array.isArray(channels) || channels.length !== 3 ||
      !channels.every(v => typeof v === 'boolean'))
    return need('Supply a three-channel mask and review the lighting pairings.');
  const current = Array.isArray(observed) ? observed : [observed.bChannel0, observed.bChannel1, observed.bChannel2];
  return channels.some((v, i) => v !== current[i]) ? suggest(channels) : need('Mask already matches.');
}

function materialSlot(overrides, slots, index) {
  if (!Number.isSafeInteger(index) || index < 0 || !path(overrides[index]) || !path(slots?.[index]))
    return need('Identify one overridden slot with a known base material.');
  return suggest({ slot: index, inherit: slots[index] });
}

function foliageChoice(id, values, context) {
  if (id === 'F02') {
    const pair = context.cullDistances;
    if (context.cullingReviewed === true && Array.isArray(pair) && pair.length === 2 &&
        Number.isSafeInteger(pair[0]) && pair[0] >= 0 && positiveInt(pair[1]) && pair[0] < pair[1])
      return suggest(pair);
    return need('Supply start and end distances and review scaling, fade and Nanite.');
  }
  if (values.F05 !== true) return need('Requires active shadow casting.');
  if (id === 'F05') return context.disableShadows === true && context.viewsReviewed === true
    ? suggest(false) : need('Confirm type-wide shadow intent and affected views.');
  return values.F07 === true && context.disableTwoSided === true && context.backlightingReviewed === true
    ? suggest(false) : need('Confirm two-sided shadows are on and review backlighting before disabling.');
}

function lightmapChoice(id, observed, resolution) {
  if (!positiveInt(observed.resolution)) return need('Verify the current lightmap resolution.');
  if (id === 'SM08' && resolution === 'inherit') return suggest('inherit');
  return positiveInt(resolution) && resolution !== observed.resolution
    ? suggest(resolution) : need('Supply a different positive integer resolution.');
}

function conditional(id, values, context, slots) {
  switch (id) {
    case 'SM03': case 'L02': case 'F03': return channelMask(values[id], context);
    case 'SM07': return context.customDepthUnused === true ? suggest(false) : need('Identify all custom depth consumers.');
    case 'SM08': case 'F09': return lightmapChoice(id, values[id], context.resolution);
    case 'SM14': return materialSlot(values.SM14, slots, context.slot);
    case 'L05': return context.removeLightFunction === true ? suggest('unassigned') : need('Confirm removal of this function.');
    case 'L06': return context.removeIES === true && context.brightnessReviewed === true
      ? suggest('unassigned') : need('Confirm profile removal and review brightness dependencies.');
    case 'L08': return context.visible === true && values.L07 === true
      ? suggest(true) : need('Confirm visibility intent and verify Affects World.');
    case 'F02': case 'F05': case 'F07': return foliageChoice(id, values, context);
    default: throw Error('Missing preview policy for ' + id);
  }
}

function proposal(id, target, values, context, source) {
  const rule = rules[id];
  if (rule.decision === 'report') return need('Report only. No automatic replacement.');
  if (rule.decision === 'candidate') return target.category === 'meshes'
    ? meshCandidate(id, values, target) : lightCandidate(id, values, source.kind, context);
  if (target.category === 'foliage' && !target.asset) return need('Verify the source mesh for this type.');
  return conditional(id, values, context, source?.slots);
}

// Keep each component separate, including mesh and foliage observations grouped under the same asset.
export function buildPreview(report, scan, context = {}) {
  const sources = new Map([...scan.meshes.map(row => [row.input.component, row.input]),
    ...scan.lights.map(row => [row.component, row])]);
  const byComponent = new Map();
  for (const group of report.groups) for (const target of group.targets) {
    byComponent.set(target.component, { target, groupSize: group.targets.length, values: {} });
  }
  for (const { id, component, state, value } of report.observations) {
    if (state === 'match' || state === 'clear') byComponent.get(component).values[id] = value;
  }
  const findings = [];
  for (const { id, component, state, value, label } of report.observations) {
    if (state !== 'match') continue;
    const { target, values, groupSize } = byComponent.get(component);
    const hints = context?.[target.type ?? component] ?? {};
    const packagePath = path(hints.package) && !/[.:]/.test(hints.package) ? hints.package : null;
    findings.push({ ...target, groupSize, package: packagePath, id, setting: label, observed: value, ...rules[id],
      ...proposal(id, target, values, hints, sources.get(component)) });
  }
  return { readOnly: true, applyAvailable: false, rules, findings };
}

export function previewMarkdown(report, preview) {
  const out = ['', '## Read-only Preview', '',
    'Apply is unavailable. Each suggestion is conditional. No edit or transaction is requested.',
    'Use the target index above for exact actor, component and asset paths. Group counts cover this scope only.', ''];
  if (report.targets.some(t => t.type))
    out.push('Foliage covers loaded owners only. The full owner list is unverified. Type changes can affect other instances.', '');
  if (!preview.findings.length) out.push('No matched settings in this scope.', '');
  const numbers = new Map(report.targets.map((t, i) => [t.component, i + 1]));
  let current;
  for (const row of preview.findings) {
    if (current !== row.component) {
      if (current) out.push('');
      current = row.component;
      out.push('### T' + numbers.get(current) + ' · ' + display(row.label), '',
        'Package ' + display(row.package) + ' · Components in scope sharing this group ' + row.groupSize +
        (row.type ? ' · Type ' + display(row.type) + ' · Instances ' + row.instances : ''), '',
        '| Check | Setting | Observed | Proposed | Review needed |', '|---|---|---|---|---|');
    }
    out.push('| ' + [row.id, row.property ?? display(row.setting),
      row.observed === null ? 'Unassigned' : display(row.observed), row.proposed === null ? '—' : display(row.proposed),
      row.proposed === null ? row.requires : row.review].join(' | ') + ' |');
  }
  if (report.targets.length) {
    out.push('', '### Decisions for checks in scope', '',
      'Candidate identifies a possible future edit. Preview covers conditional alternatives. Report gives no replacement.', '',
      '| Check | Decision | Trade-off or dependency |', '|---|---|---|');
    for (const [id, counts] of Object.entries(report.coverage)) {
      if (!Object.values(counts).some(Boolean)) continue;
      const rule = preview.rules[id];
      out.push('| ' + [id, rule.decision, rule.review].join(' | ') + ' |');
    }
  }
  return out.join('\n') + '\n';
}
