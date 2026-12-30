---
name: optimize-level
description: Review the loaded Unreal level or selected actors for static mesh, light and foliage settings. Group 40 read-only checks by asset while preserving actor identities.
argument-hint: "[scope]"
---

# Review level settings

Scope — `$ARGUMENTS`

Use the current UE 5.9 project regardless of how it was created. No ECU project files, naming conventions, startup map or previous run are required. Resolve helpers from the installed ECU root. Never initialize, convert or install anything in the project.

- `/ecu:optimize-level` covers supported loaded actors in the current level.
- `/ecu:optimize-level selected actors` uses the actual editor selection. Never expand an empty or unknown selection to the full level.
- For `static meshes`, `lighting` or `foliage`, restrict reads to that category. Do not scan another category as a fallback.

Use [the check definitions](references/checks.md) for the 20 static mesh, 8 lighting and 12 foliage filters. Keep configuration separate from measured cost. Use the existing profiling, material, PCG and foliage diagnosis routes for their own questions. This skill does not authorize material graph, shader or rendering diagnosis.

## Read only

1. Reuse current supplied evidence. For a fresh authorized read, first follow `${ECU_ROOT}/skills/unreal-mcp/SKILL.md`. Verify the intended project, editor world, stopped play state, schema and access mode. Only the main session may make native MCP calls, one at a time. Without access, report the missing evidence. Never bypass a filtered operation, enable a plugin or change configuration.
2. Preserve the map, selection, modes, open assets, package dirty flags and affected files. For live work compare these before and after with the same inventory and foliage identities. Never select, load additional cells, create, edit, build, save, restart or close. Stop on a refused call, changed world or conflicting evidence.
3. Use the [evidence format](references/evidence.md) with `node "${ECU_ROOT}/scripts/optimize-level.mjs" --json`. The helper reads JSON on standard input and returns requested reads or a report. It cannot access the editor itself. If a helper is unavailable, report the gap without changing the project.
4. Report scope, grouped findings, affected actor and component paths, instance counts, unknowns and inapplicable checks. Preserve both owners of a shared mesh. Mention coverage limits. Never claim unchanged state without matching before and after evidence. Do not apply fixes.
