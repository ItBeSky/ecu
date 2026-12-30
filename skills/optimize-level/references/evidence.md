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
