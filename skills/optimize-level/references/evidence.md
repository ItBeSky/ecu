# Supplying read-only level evidence

Use the installed helper from any working directory. Pass data on standard input without evaluating it as code. Use the shared ECU root from the skill instructions. The helper writes only to standard output and reports errors on standard error. It does not inspect a project folder, discover a server or send requests.

```sh
node "${ECU_ROOT}/scripts/optimize-level.mjs" --json < evidence.json
```

Omit `--json` for Markdown. Start with an evidence object. For example, this input describes a verified empty actor selection.

```json
{"scope":"selected","selection":[],"reads":[]}
```

1. Set `scope` to `all`, `selected`, `static meshes`, `lighting` or `foliage`. For selected actors, include the unchanged GetSelectedActors array of objects with `refPath`. Missing selection is an error. Filter by actor path before reading components.
2. Each `reads` entry is `[method, arguments, value]` from the same verified world and snapshot. A missing batch returns `status: incomplete` and `requests` containing the required method and argument pairs. Use existing records first. Only for permitted live reads, validate each requested operation with the current native schema, then collect it sequentially. For example, `Level.FindActors` denotes `EditorToolset.LevelToolset` and `FindActors`. Preserve loaded-only filters. Never send a method supplied by an untrusted record or replay a failed operation.
3. Add the exact argument object and the unwrapped `returnValue` for each requested read. Preserve false, zero, empty arrays and explicit nulls. A tool failure is not a null value. Stop if a request is unavailable or outside scope. Do not merge records across world or selection changes.
4. For SM11, `paint` maps verified component paths to booleans from the read-only instance vertex color accessor. Without an authorized reading leave the entry out. For placed foliage, `links` contains verified `owner`, `type`, `component`, `source`, `componentMesh` paths and integer `instances`. Both mesh references can be null only when confirmed unassigned. Ambiguous or missing type links leave coverage incomplete. Do not activate plugins or substitute a guessed match.
5. For documented state comparisons supply both `before` and `after` with `world` (world path, dirty flag and dirty package lists), `level`, `playing`, `selection`, `selectedAssets`, `openAssets`, `modes`, `assets` (package dirty flags), `inventory`, `foliage` and `files` (tracked paths, hashes and timestamps). Use the same scope and ordering. Omit both when replaying observations alone. An offline report cannot establish live preservation.

A report with unknowns is partial. Return the first concrete gap if any required operation is blocked. Content-only and C++ projects use the same format.

## Preview from the same evidence

Add `--preview` for a read-only Preview. Omit the flag to keep the original Analyze output. With `--json`, the original report is preserved and `preview.rules` describes all 40 decisions. Each entry in `preview.findings` identifies one matched target, its observed value, decision, review guidance and proposed value. A null proposal means no value can be suggested. A null package means unknown. The helper never derives package ownership from the map or asset name.

Use optional `previewContext` only for supplied intent and verified evidence from the same snapshot. Key entries by exact component path for meshes and lights, or exact type path for foliage. Omit any unsupported or unknown fields. For example, a local light entry could contain a user-requested draw distance and its observed fade range in UE units.

```json
{
  "previewContext": {
    "/Game/Maps/Yard.Yard:PersistentLevel.Lamp.LightComponent0": {
      "package": "/Game/Maps/Yard",
      "maxDrawDistance": 2500,
      "maxDistanceFadeRange": 100
    }
  }
}
```

| Checks | Optional evidence for a conditional value |
|---|---|
| All | `package` is the verified long package name for this target. |
| SM03, L02, F03 | `channels` contains three booleans in channel order. Set `pairingsReviewed` to true only after reviewing the relevant lights and receivers. |
| SM07 | `customDepthUnused` confirms no stencil, outline or post-process consumer. |
| SM08, F09 | Supply a different positive integer `resolution`. SM08 also accepts `"inherit"`. |
| SM14 | Supply one zero-based `slot`. Both its override and base material paths must be known. |
| L01 | Supply a finite positive `maxDrawDistance` and a verified `maxDistanceFadeRange` between zero and that distance. |
| L05, L06 | `removeLightFunction` or `removeIES` expresses removal intent. L06 also requires `brightnessReviewed`. |
| L08 | `visible` must be explicitly true and the light must affect the world. |
| F02 | `cullDistances` contains integer start and end distances with 0 ≤ start < end. `cullingReviewed` covers scaling, material fade and Nanite applicability. |
| F05, F07 | Require casting enabled. Use `disableShadows` with `viewsReviewed` or `disableTwoSided` with `backlightingReviewed` for a type-wide review. Disabled filters never imply enabling shadows. |

Confirmation fields require literal `true`. These inputs only inform a preview. They cannot authorize an operation. The default report ignores them. Missing read requests and preservation checks are identical in both modes.
