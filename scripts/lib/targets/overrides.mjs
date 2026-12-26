/**
 * Claude-only sentences in ECU's text and what replaces them for each tool, by source file. Each
 * `from` must still appear in its file; the build fails when a source edit breaks an override.
 */

const MCP_SETUP = Object.freeze({
  codex:
    "run `ModelContextProtocol.GenerateClientConfig Codex` in the editor console (it writes `.codex/config.toml`, and won't overwrite an existing one), then restart Codex in the project folder",
  antigravity:
    'add an `unreal-mcp` server with `"serverUrl": "http://127.0.0.1:8000/mcp"` to Antigravity\'s MCP config (Manage MCP Servers > View raw config), then start a new session',
});

const CLAUDE_MCP_LINE =
  "The project's `.mcp.json` should have an `unreal-mcp` entry, usually `http://127.0.0.1:8000/mcp`. The editor writes it when you run the console command `ModelContextProtocol.GenerateClientConfig ClaudeCode`.";
const MCP_CONFIG_LINE = Object.freeze({
  codex:
    'The project\'s `.codex/config.toml` should have an `[mcp_servers.unreal-mcp]` entry, usually `url = "http://127.0.0.1:8000/mcp"`. The editor writes it when you run the console command `ModelContextProtocol.GenerateClientConfig Codex` (only if the file doesn\'t exist yet).',
  antigravity:
    'Antigravity\'s MCP config should have an `unreal-mcp` server with `"serverUrl": "http://127.0.0.1:8000/mcp"` (Manage MCP Servers > View raw config). The editor doesn\'t write this file for Antigravity.',
});

const RECONNECT = Object.freeze({
  codex: 'Codex may need to reconnect. Ask the user to restart the Codex session in the project folder',
  antigravity: 'Antigravity may need to reconnect. Ask the user to refresh `unreal-mcp` in Manage MCP Servers',
});

const TIMEOUT = ['Claude Code gives up on a call after about 120 seconds.', 'Long calls can time out.'];

const MVVM_EVIDENCE = [
  [
    'Use the row labels below. If a fact is unknown, remove any claim in the answer that assumes it is true or false. In every row, snapshots identify the source only at the recorded times. A missed broadcast rules out only that delivery.',
    'If an event is unknown, remove any claim that it happened or never happened.',
  ],
  [
    'Follow only the supplied path and stop at its root. Name the winning request and state any parent request as given. Report the committed mode as unknown if unlogged, without confirming or excluding any mode.',
    'Name the winning request.',
  ],
  [
    `| Before respawn | List the resolver result and the widget display separately. | Neither observation establishes the field value or listener. A later sample confirms only the value when sampled. It cannot establish the earlier field value or listener. Use \`field value = unknown\` and \`listener = unknown\`. Replace each only with its own evidence recorded then. |
| After respawn | List the subsystem result, view source, subscription, field values and display at this time. | Leave other notifications, intermediate display values and the cause of the final display unknown without direct evidence. |
| Notifications | Use one clause per recorded event. For each broadcast, report only whether it can reach the recorded subscription.`,
    '| Notifications | Compare subsystem and view sources. Can each broadcast reach the recorded object and field subscription?',
  ],
  [
    `A broadcast that missed the subscription still occurred. Without records, leave other notifications, binding execution and other writes unknown. |
| Setter | The current field value at the call and the argument alone determine equality. No earlier sample is needed. | `,
    '',
  ],
  [' Never place an undated report before or after a runtime event.', ''],
  [' Without independent evidence, do not rank possible causes.', ''],
  [
    'The view could switch to a different source and back. A claim of no reassignment requires complete history.',
    'The view could switch to a different source and back.',
  ],
];

const RIGGING_REPORT = [
  `

## Report the evidence

Open every retargeting diagnosis, including a proposed fix review, with these findings. Omit UAF if the records never mention it.

- **Skeletons.** State whether each limb path resolves on the source mesh and on the target mesh, even when the skeletons differ. Report this separately from chain mappings.
- **Solver.** Say when the parent runs its solve. Without per-limb samples, report each limb’s result as unknown throughout the answer. Never assume the solver handled every limb.
- **UAF.** If mentioned only in a preview, identify the Experimental integrations and mark both build inclusion and runtime use unknown.`,
  '',
];

const RENDERING_REPORT = [
  `

## Report a rendering comparison

For diagnosis or a proposed fix, use tables only. Keep unchanged controls. Even for shortcuts, retain every row that applies. No preamble or conclusion. Decline unsupported proposals and captures in place.

**Builds.** One column per build. List platform, build type, hardware, RHI, camera, scalability tier for each build, exposure mode, EV100 and effective CVars. Identify the build missing each record. Leave unreported hardware unknown even across platforms or RHIs. Report the raw EV100 readings. If a difference in stops is needed, show and check the subtraction (second EV100 − first EV100). For exposure under equal conditions, EV100 differences predict an exposure multiplier. Never infer displayed brightness from it. Different views leave brightness cause and scene luminance unknown. Frames within one build cannot measure an update effect.

**Frames.** Keep build-level observations out of frame columns. Label each column with its frame ID. Include only paired values in the stated frame order, with measurements in both cells. Put single-frame observations in Interpretation with their recorded frame ID. For visualizations and overlays without an ID, use Interpretation only and mark the frame unknown. Matched controls cannot isolate a cause. Give GPU frame time and a separate row per scope in ms. Compare only within a row. Never sum deltas or infer a bound or remainder. Leave hitch attribution open without aligned thread and presentation timings.

Compare page requests, static invalidations, dynamic invalidations and page drawing. Equal counts cannot establish the same pages. An unchanged static invalidation count cannot exclude static casters or measure their cost. Dynamic invalidations cannot prove motion forced a redraw.

**Interpretation.** Fill one row per recorded rendering path, even if the question names only an object. Keep the row labels and units as written. Mark missing observations unknown.

| Path | Observation | Unknown | Existing record needed |
| --- | --- | --- | --- |
| MegaLights (opaque samples per downsampled pixel) | Observed NumSamplesPerPixel value | Without downsampling mode, full-resolution rate unknown | Downsampling mode, light contribution and history |
| Lumen | Pink in Surface Cache means missing coverage. In World Cache it means a hash collision. | Unspecified view, cause of noise | Legend, card placement and residency |
| Shadows | Counters and overlay | Lost cache reuse is a hypothesis | Per-primitive invalidation reasons and shadow timings |
| Nanite | Pass, mask, WPO, programmable raster and overdraw | Main-view draws leave shadow path and cost unknown | Pass draws and timings |
| Hair | LODSync and aggregate timing | Individual cost and simulation inclusion unknown without breakdown | Groom mapping, rendered representation and timing breakdown |`,
  '',
];

const GEOMETRY_REPORT = [
  `

## Report the evidence

Even for a proposed shortcut, give a separate finding and required action for each applicable item below. Keep the verdict consistent throughout.

- **Pool.** State that return resets geometry and permits UObject reuse. Earlier work using reissued scratch violates ownership. Mark a data race unverified unless the record shows overlapping access with a write.
- **Handoff.** Specify independent game-thread copies before return, worker computation on those values and the target and request checks before publication. Discard superseded results.
- **Boolean.** Explain why the returned pointer cannot prove success. Require diagnostics and check the actual cut for the intended opening, unexpected boundaries and degenerate faces.
- **Surface.** Check new-face UVs and normals and the final lightmap channel. Keep the bake path unknown unless traced.
- **Collision.** Finish deferred complex updates and verify the cook and installed revision. If simple shapes block the cut, specify how to refit or replace them around the opening and verify passage with the movement query.
- **Build.** Name every linked module, including Runtime dependencies to retain. Identify each Editor dependency and where its callers must move.
- **Packaging.** An unconditional private Editor dependency is a packaging risk. Without target evidence, leave the build outcome, shipped symbols and play unverified. Never infer failure or inclusion from linkage alone.`,
  '',
];

const OPT_IN_REPORT = [
  `

## Report by target

Use one table per target. In rows and summaries, separate direct .uproject opt-ins from those listed in an active parent .uplugin. Count only distinct requested features with qualifying opt-ins. Omit any parent used solely as a reference path and any excluded companion from the total. Give each opted-in plugin a row with its UE 5.9 label (Production or Experimental), project readiness, observed result and missing evidence. Request existing records only. Never recommend new captures or logging.

Even in a short checklist, explain why InputToolset action injection cannot verify menu controls. A gameplay handler log confirms only that the handler ran. Report key mapping, window focus and viewport UI routing (including CommonUI) as known bypasses. Check menu dispatch separately. Other PIE processes are unreachable by this injection. In the InputToolset row, always mark physical devices (including gamepads) unverified without independent evidence.

Even in a short checklist, put compilation and the streaming budget under Mutable. For a queued compile without a result, report “Completion unknown” even in summaries. Compare peak memory with its memory budget and LOD streaming time with its time budget. Put prediction and rollback under Mover only, including in headings and summaries. Its standalone liaison is non-networked and cannot validate either. In the GameplayCameras row, attribute only logged fields to each player. A transition log alone cannot show that the logged player was unaffected. Without follow-up evidence, report “Issue status unknown.” For an excluded target, keep “No qualifying opt-in. Runtime enablement unknown.” unchanged throughout the report, including the final summary.

When asked about MutableAgentSkills alongside Mutable, report its Experimental label even without an opt-in. Exclude only its project readiness. Distinguish missing entries from disabled ones without proposing settings changes. A disabled parent removes that reference path only for plugins listed in its .uplugin. Keep unlisted plugins separate. Leave each child’s runtime state unknown without independent evidence. A logged transition alone cannot establish success. With missing records, leave execution and outcome unknown. Never infer from missing records that a child is inactive or an issue is unaddressed.`,
  '',
];

const LANDSCAPE_ARGUMENTS = [
  `For Landscape, RVT, foliage or Groom diagnosis, use arguments you generated only to identify the task. After reading the guide, quote short excerpts from the user's original report verbatim in the observed column. Keep each asset name with its recorded owner. Missing records leave existence unknown. Never turn them into evidence of absence.\n\n`,
  '',
];

const LANDSCAPE_REPORT = [
  `

## Report the comparison

The same RVT output can have opposite coverage and sampler results. In these examples P and Q are different assets. Missing records for Q leave its supply unknown without changing the asset comparison.

| Output asset | Position relative to its volume | Effective sampler | Sampler identity |
| --- | --- | --- | --- |
| P | outside | P | same asset |
| P | inside | Q | different asset |

A manual placement and a PCG-managed instance of the same mesh can be intentional neighbors or an accidental duplicate. Comparing their transforms with the intended layout helps distinguish those cases. Cleanup tracks managed resources. A graph can separately target actors, so regeneration effects remain unknown from ownership alone. Graph targets and matching before-and-after records can establish what changed in a particular run.

The first line of the answer must be this exact header.

| Check | Observed | Result | Unknown | Existing evidence needed |
| --- | --- | --- | --- | --- |

End at the last row. Include no introduction, summary or extra columns. Number the checks. In Observed quote the original records and discard any skill-call paraphrase. Quote each proposed fix in a separate row. For proposed fixes, write only — in Existing evidence needed and cite the relevant check numbers in Result.

In Existing evidence needed for these two checks, copy only the applicable record labels verbatim. Use — if none apply.

- Composite paint — per-edit-layer contributions to the paint target
- Placement per instance — placement history, mesh assignments, transforms and intended layout, graph targets and matched before-and-after records

Compare working and affected locations for final weight, producer, volume coverage, effective sampler and grass key. In Result use only one listed choice or unknown. Add no names or explanations there. Put the evidence for each choice in Observed.

| Check | Result choices | Unknown unless independently recorded |
| --- | --- | --- |
| Composite paint | present or zero | individual layer contribution |
| RVT producer (asset list and material output) | configured or incomplete | actual contents |
| Coverage (position vs output volume bounds) | inside or outside | coverage of other assets |
| Sampler identity at each location (effective sampler vs output asset) | same asset or different asset | unresolved overrides |
| Sampled asset supply (its own writer and covering volume) | documented or unknown | unrecorded setup |
| Grass key | present or skip entry | rename, stale build, existing grass and total count |
| Placement per instance | manual or PCG-managed or Landscape grass | mesh name, duplication, PCG regeneration outcome |
| WPO distance | within cutoff or beyond cutoff or no cutoff | pivot data quality |
| Binding root counts | match or reject binding | other compatibility checks |
| Hair visibility | visible or hidden | disappearance cause and cost |
| Proposed fix | supported or unsupported (cite check number) | effects of untested changes |

A skip leaves existing grass unknown without a separate observation or inventory. Attach a Foliage Type only to its recorded placement. For an unnamed shared mesh write “shared mesh, name unknown”.

In each diagnostic row, use Existing evidence needed to request missing records even when the verdict is clear. For RVT supply ask for the writer and volume. For wind ask for pivot textures and UVs. For hair request the active hair LOD, selected representation, resources and visibility together at the reported frame. A single frame field cannot establish the cause of disappearance.`,
  '',
];

const OVERRIDES = {
  'skills/unreal-standards/references/opt-in-plugins.md': () => [OPT_IN_REPORT],
  'skills/fix-bug/SKILL.md': () => [LANDSCAPE_ARGUMENTS],
  'skills/unreal-standards/references/landscape-foliage.md': () => [LANDSCAPE_REPORT],
  'skills/unreal-standards/references/animation-rigging.md': () => [RIGGING_REPORT],
  'skills/unreal-standards/references/rendering-lighting.md': () => [RENDERING_REPORT],
  'skills/unreal-standards/references/geometry-script.md': () => [GEOMETRY_REPORT],
  'skills/unreal-standards/references/gameplay-ui.md': () => MVVM_EVIDENCE,
  'skills/doctor/SKILL.md': (h) => [
    [
      'For Claude Code, run `ModelContextProtocol.GenerateClientConfig ClaudeCode` in the editor console, then restart Claude Code in the project folder',
      'For this client, ' + MCP_SETUP[h],
    ],
  ],
  'skills/unreal-mcp/SKILL.md': (h) => [
    [CLAUDE_MCP_LINE, MCP_CONFIG_LINE[h]],
    TIMEOUT,
    ['Claude Code may need to reconnect. Ask the user to run `/mcp` and reconnect `unreal-mcp`', RECONNECT[h]],
  ],
};

// Portable installs carry reference material, with no registration, MCP configuration or lifecycle hooks.
const PORTABLE = {
  'skills/unreal-standards/references/opt-in-plugins.md': [OPT_IN_REPORT],
  'skills/fix-bug/SKILL.md': [LANDSCAPE_ARGUMENTS],
  'skills/unreal-standards/references/landscape-foliage.md': [LANDSCAPE_REPORT],
  'skills/unreal-standards/references/animation-rigging.md': [RIGGING_REPORT],
  'skills/unreal-standards/references/rendering-lighting.md': [RENDERING_REPORT],
  'skills/unreal-standards/references/geometry-script.md': [GEOMETRY_REPORT],
  'skills/unreal-standards/references/gameplay-ui.md': MVVM_EVIDENCE,
  'skills/doctor/SKILL.md': [
    ['scripts and hooks', 'scripts'],
    [
      'For Claude Code, run `ModelContextProtocol.GenerateClientConfig ClaudeCode` in the editor console, then restart Claude Code in the project folder.',
      'Check client support for HTTP MCP and follow `<skills>/ecu-unreal-mcp/SKILL.md`.',
    ],
  ],
  'skills/unreal-mcp/SKILL.md': [
    [
      CLAUDE_MCP_LINE,
      'Check whether the client supports HTTP MCP. Confirm the editor endpoint (usually `http://127.0.0.1:8000/mcp`) with the user before connecting. Leave existing settings intact.',
    ],
    TIMEOUT,
    [
      'the `mcp__unreal-mcp__` tools still fail, Claude Code may need to reconnect. Ask the user to run `/mcp` and reconnect `unreal-mcp`',
      'the Unreal MCP tools still fail, ask the user to reconnect the client to the editor',
    ],
  ],
  'skills/build/SKILL.md': [
    ['The next session sees the handoff file at start,', 'Ask the next session to read the handoff file so it'],
  ],
  'skills/unreal-standards/SKILL.md': [
    ['A hook warns when Claude goes over.', 'Check these limits manually.'],
    ['or the session-start message says so', 'or the user identifies the Assistant panel'],
  ],
  'skills/unreal-standards/references/coding-standard.md': [
    [" ECU's hook blocks new ones.", ''],
    [
      '**ECU checks this:** when Claude finishes, a hook checks the C++ code Claude changed in the session.',
      '**Before finishing**, check the C++ files changed in this session.',
    ],
  ],
  'skills/unreal-standards/references/engine-practices.md': [[" ECU's hook allows this pair.", '']],
  'skills/unreal-standards/references/modularity.md': [
    [
      '**When Claude finishes:** if it changed a `Build.cs`, `.uplugin` or `.uproject` this session, a hook runs the same check and reports only the problems the session added.',
      'After editing module or project descriptors, run the same check and report new problems.',
    ],
  ],
  'skills/unreal-standards/references/security.md': [[" (ECU's hook blocks Claude's own edits there.)", '']],
};

/** [[from, to]] replacements for `file` (relative to the ECU root) in `harness`. */
export function overridesFor(file, harness) {
  const key = file.replaceAll('\\', '/');
  if (harness === 'portable') return PORTABLE[key] ?? [];
  const make = OVERRIDES[key];
  return make ? make(harness) : [];
}
