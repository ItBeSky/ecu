---
description: Offline Geometry Scripting questions (mesh reuse, baking, shipping)? Use the guide without project access. Review plugin opt-ins and maturity, collision, physics and Blueprints read-only. Audit C++ & plugins.
when_to_use: For opt-in checklists, pair Mutable with compilation and streaming, and Mover with prediction and rollback.
argument-hint: "[base branch or files to review]"
---

# Review

Scope: `$ARGUMENTS`.

For Geometry Scripting or `UDynamicMesh`, read `${ECU_ROOT}/skills/unreal-standards/references/geometry-script.md` directly. When Codex lists skills without paths, use `skills.read` with package `unreal-standards` and resource `references/geometry-script.md`. Review designs and incidents from supplied records only and stop before scans, editor discovery, diffs or changes. If unavailable, flag the gap and stop. Continue below only for an explicit source review.

For UE 5.9 opt-in or readiness reviews of Mutable, Mover, GameplayCameras, UnrealCanvas or InputToolset, use supplied records only. For each target, require a matching `Plugins` entry in its `.uproject` or an active project `.uplugin` with `Enabled: true` and applicable platform, target and configuration filters. Only then read `${ECU_ROOT}/skills/unreal-standards/references/opt-in-plugins.md` for that feature. When Codex lists names without paths, use `skills.read` with package `unreal-standards` and resource `references/opt-in-plugins.md`. Skip disabled, missing or conflicting references. Engine defaults and headers never qualify. Flag missing evidence or an unavailable guide and stop before scans, discovery or changes. Continue below only for a separate source review.

For CommonUI stacks, MVVM ViewModels or widget binding audits, read `${ECU_ROOT}/skills/unreal-standards/references/gameplay-ui.md`. Review incidents and proposed fixes from supplied records only and stop before project scans, editor discovery, diffs or changes. If unavailable, flag the gap and stop. Continue below only for an explicit source review.

For component collisions or Chaos physics, read `${ECU_ROOT}/skills/unreal-standards/references/physics-collision.md`. Review incidents and proposed fixes from supplied records only and stop before project scans, editor discovery or edits. If unavailable, flag the gap and stop. Continue below only for an explicit source review.

For read-only inspection of an existing gameplay Blueprint, including native callers and reflected functions, use `${ECU_ROOT}/skills/unreal-standards/references/blueprints.md`. If the guide is unavailable, use supplied evidence only and flag the gap. Stop after reporting findings, even when given C++ code as evidence. Continue below only for a separately requested C++ or plugin change review.

For C++ Render Dependency Graph (RDG) passes or global compute shaders, read `${ECU_ROOT}/skills/unreal-standards/references/rdg-shaders.md`. For diagnosis or a supplied-record review, use supplied evidence only and stop before project scans, editor discovery, execution or changes. If the guide is missing, flag the gap and stop. Continue below only for an explicitly requested source review.

For Unreal PCG C++ elements or PCG graph review, read `${ECU_ROOT}/skills/unreal-standards/references/pcg.md`. For graph diagnosis use supplied evidence only and stop before editor discovery, diffs or fixes. If unavailable, flag the gap and stop. Continue below for an explicitly requested code review.

For Game Features or Modular Gameplay, read `${ECU_ROOT}/skills/unreal-standards/references/game-features.md`. For diagnosis or a supplied-record review, use supplied evidence only and stop before scans, editor discovery or changes. If the guide is missing, flag the gap and stop. Continue below only for an explicitly requested source review.

For Mass Entity (MassEntity) processors, Actor synchronization with Mass or Smart Object slots, read `${ECU_ROOT}/skills/unreal-standards/references/mass-entity.md`. For diagnosis or a supplied-record review, use supplied evidence only and stop before scans, editor discovery or changes. If the guide is missing, flag the gap and stop. Continue below only for an explicitly requested source review.

For interacting gameplay rules, use **Gameplay interactions (ECU)** in `${ECU_ROOT}/skills/unreal-standards/references/build-and-test.md`. Trace competing events through the state owner to the observed effects. Report unspecified outcomes as unresolved design decisions. For a design or evidence review alone, use only supplied records and stop before scans, editor discovery, diffs or changes.

For device handoff, movement across frame rates, attack timing, reloads, charged fire or pickup readability, use **Player controls, movement and combat (ECU)** in `${ECU_ROOT}/skills/unreal-standards/references/build-and-test.md`. For design or evidence review alone, use supplied records only and stop before scans, editor discovery, diffs or changes.

For equipment grants, stacking, set bonuses, statuses, effect chains or cancellation costs, use **Abilities, equipment and synergies (ECU)** in `${ECU_ROOT}/skills/unreal-standards/references/gameplay-abilities.md`. For design or evidence review alone, use supplied records only and stop before scans, editor discovery, diffs or changes.

For save migration, interrupted transactions, quest order, crafting, item transfers or level rewards and caps, use **Progression, inventory and persistence (ECU)** in `${ECU_ROOT}/skills/unreal-standards/references/save-games.md`. For design or evidence review alone, use supplied records only and stop before scans, editor discovery, diffs or changes.

For C++ review with an empty scope, review uncommitted changes plus commits not on the main branch where applicable. Before requesting a provider diff, follow `${ECU_ROOT}/skills/unreal-standards/references/git-workflow.md`. Limit Git commands to confirmed Git paths. For other providers use supplied changes or ask for the missing scope.

1. Collect the change: `git diff` (and `git diff <base>...HEAD` if a base was given). Include staged changes and relevant untracked paths. Supply the changed paths and scope so the reviewer can read current files directly. Share missing content only when inaccessible.
2. Give a separate, read-only `ecu:ue-cpp-reviewer` the following:
   - the current revision, changed files, local edits and who authored them
   - the original requirements, exclusions and acceptance checks
   - paths to the plugin's `.uplugin` and relevant `Build.cs` files;
   - the relevant dependencies and findings from the current project graph. If scope, descriptors, module layout or build rules changed or the graph is missing, run `node "${ECU_ROOT}/scripts/module-graph.mjs" --path <projectDir>`, the module dependency check;
   - For public, reflected or cross-module changes compare the plan with the actual diff. Include new consumers and removed edges from the earlier graph when available. Flag missing coverage. Check affected data with `/ecu:validate-content` within the agreed scope.
   - the current `engineDir` (if missing or stale, use `node "${ECU_ROOT}/scripts/ue-env.mjs"`) to check engine headers. The reviewer has no shell.

   Leave out your opinion. If a separate reviewer is unavailable, use the reviewer guide in a read-only pass and disclose the fallback.
3. If the change touches files, processes, network, the MCP server, Python execution, secrets or settings, have the reviewer perform a separate security pass against `${ECU_ROOT}/skills/unreal-standards/references/security.md`. Include that pass in the fallback too.
4. Reconcile findings from all reviewers and passes on the same revision before choosing fixes.
   - Merge findings only when the location, root cause and affected behavior all match. Keep independent defects on the same line separate.
   - Report each duplicate once at the highest supported severity regardless of review order. Keep that finding's evidence, impact and proposed fix together.
   - If reports conflict, record both claims, explain what the evidence establishes and mark unsupported claims unverified. Base fixes and the verdict only on supported findings.

   For example, two reviewers rate the same actor edit at `Tool.cpp:42` MEDIUM and HIGH. If the call path shows the edit bypasses undo, report one HIGH and recommend an `FScopedTransaction` with `Modify()` before the edit. Report off-thread actor access on that line separately. If one reviewer claims an unauthorized save but the code only shows an in-memory edit, mark the CRITICAL claim unverified. With HIGH findings still open and no supported CRITICAL, return **WARN**.

   Within the approved scope, fix every CRITICAL and HIGH finding and the cheap MEDIUM ones. List LOW (style) findings for the user, but don't churn the code for them unless asked. If you disagree with a finding, explain why.
5. **Verify once.** For unchanged inputs, reuse successful evidence from this task. Run missing or stale checks with the `build` and `test` skills. Match all inputs including uncommitted edits, target, platform, configuration, loaded binaries, test scope and relevant editor state. A commit ID alone is insufficient. Honor explicit fresh runs and keep packaging and post-restart checks. During pre-build review inside Unreal Assistant, return pending checks after reviewing fixes. The caller owns the handoff. For standalone review use the build skill for any required handoff.
   - On handoff, match the operation ID, input digest and products using the build skill's `--status`. Require a fresh process and loaded path evidence after restart. Compare expected test names against the new report. Keep partial runs pending.
   - After fixes, independently review changes again. Unless awaiting handoff, rebuild and retest affected behavior and repeat affected editor checks. Stop after a clean round without further edits or after three rounds. Report unresolved findings and unverified checks.
6. Report the findings table (severity · file:line · issue · fix · status). Include the evidence and impact in the issue column. Give the verdict **APPROVE** (no CRITICAL or HIGH), **WARN** (HIGH remain) or **BLOCK** (CRITICAL remain).
   - Report the review mode separately from the verdict for each pass. Name the reviewer, revision, files inspected and supporting evidence. Use **Independent** only when a separate reviewer who did not author the changes inspected the current diff against the requirements. Reassess after edits.
   - Use **Self-review** when the same agent wrote and reviewed the change, even in a separate pass. Use **Unverified** for missing authorship, reviewer, revision or inspection evidence. Neither satisfies a required independent review. In either case, mark that requirement blocked even with an **APPROVE** verdict.
   - Report verification separately from the verdict. Give each full test path, result and evidence source. Use **Fresh** only for checks executed in this run. Count new executions separately.
   - For **Reused** successes, cite the original run or report and its exact scope. Reused checks count as zero new executions.
   - Never reuse a pass with changed binaries, a partial suite or a requested fresh run. Keep confirmed failures visible and name any missing checks as unverified.
