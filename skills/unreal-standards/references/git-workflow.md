# Project version control and Git commits (ECU)

## Select the provider for a UE 5.9 project

Start read-only. At the first version control decision, use the user's confirmed choice for this project, workspace and paths. For new work with no provider chosen, use the recommendations below. For an existing project, ask once about unresolved paths. Skip this question for unrelated work.

> Which system manages these files? Choose Git with or without LFS, Lore, Perforce, SVN, Plastic SCM, another system or none. If code and assets use different systems, which folders does each manage? If you're unsure, I can check local markers.

- Keep the answer in this session. Reuse it without a second prompt for the same scope. Reconfirm a changed project, workspace, mapping or conflicting editor provider. Only record a preference in the existing plan handoff if requested. Never carry over credentials or approval.
- Map each path separately, including the project file, config, plugins and external actor packages when involved. For example, Git for `Source` and Lore for `Content` leaves `Plugins` unresolved. Ask one question naming the affected plugin before any provider query. Never pick the longest of overlapping mappings.
- GitHub Desktop is a Git client. LFS is a Git extension. An installed UE plugin, tool listing or parent repository alone cannot identify the owner. Keep another system manual. For none, skip provider commands and mention the missing recovery point before risky work.
- Choosing a provider does not authorize setup, connecting, changing settings, checking out, saving or submitting. Never run a provider command to discover the choice.

### Recommend a provider for new work

Reuse confirmed mappings, including mixed providers and `none`, without asking again. For example, a game can stay in Lore while OpenVoxel stays in its own Git repository on GitHub. Preserve the plugin exclusion. If an existing path's owner is unknown or conflicting, ask about that path before suggesting a change.

Offer advice only when the user is choosing version control for a new project or plugin. Use the stated purpose and expected assets. An empty folder alone tells you neither. If the choice matters now, explain the best fit in one sentence and ask once.

| New work | Suggested choice and reason |
| --- | --- |
| Reusable, code-only C++ plugin | Git on GitHub keeps code reviews and releases independent of any game. |
| Reusable plugin with large binary assets | Prefer Git LFS for a GitHub workflow, or Lore when the team needs Unreal asset checkout. |
| New UE 5.9 game with many maps and binary assets | Suggest Lore for editor checkout and locking. Flag its UE 5.9 integration as experimental. |
| Project-specific plugin | Follow the host project's provider for that path so the plugin and game travel together. Respect any separate mapping. |

> This C++ plugin will be shared across games. Git on GitHub (Recommended) lets you review and release it independently. Would you like GitHub, Lore, another system or none?

Adapt the example to the task. Keep advice read-only. Do not create a repository, connect to a service, configure a provider or change tracking based on a recommendation. A suggestion is never a confirmed mapping or permission to act.

### Resolve paths and optional local hints

For a confirmed UE 5.9 project, pass one JSON object on standard input to `node "${ECU_ROOT}/scripts/version-control.mjs"`. Supply the exact absolute `project` file, requested project-relative `paths` and only the user's `confirmed` mappings. The optional absolute `workspace` bounds inspection and defaults to the project folder. Use an approved parent workspace for a project inside a larger worktree. A confirmed `root` is relative to that workspace. A mapping path of `.` covers the project.

```json
{
  "project": "/work/Harbor/Game/Harbor.uproject",
  "workspace": "/work/Harbor",
  "paths": ["Source/Door.cpp", "Content/BP_Door.uasset", "Plugins/Doors/Doors.uplugin"],
  "confirmed": [
    { "path": "Source", "provider": "git", "root": "." },
    { "path": "Content", "provider": "lore", "root": "Game" }
  ]
}
```

Use `git`, `lore`, `perforce`, `svn`, `plastic`, `other` or `none`. Omit `confirmed` for an unknown project. Only add `--detect` after permission to check local markers. It inspects names and types along the selected paths, stopping at the workspace. A `.git` file marks a worktree root just like a directory. Never follow its pointer. Treat `.lore`, `.p4config`, `.svn` and `.plastic` as hints. Show candidates for confirmation even if there is only one. If declined, stop and set `declined` to true for any pending selection.

Report each file as `confirmed`, `unmanaged` or `unresolved` with its reason. Ask only the returned `question` when present. Stop on an unresolved path or an unverified root needed for the action. Never infer file status, lock ownership or permission to edit from this result.

### Confirm an independently managed plugin

Use the read-only selector with `--detect` after permission to check local markers. Include the relevant host and plugin files in `paths`. For example, a development host may use Lore while `Plugins/OpenVoxel` contains a Git worktree. If the boundary is unconfirmed, ask once for the folder.

> Should Git manage Plugins/OpenVoxel separately from the parent Lore workspace?

After confirmation, exclude the exact folder from the parent and map that folder to its own repository. For a workspace rooted at the project, supply these entries in `confirmed`.

```json
[
  { "path": ".", "provider": "lore", "root": ".", "exclude": ["Plugins/OpenVoxel"] },
  { "path": "Plugins/OpenVoxel", "provider": "git", "root": "Plugins/OpenVoxel" }
]
```

Exclusions are literal project-relative folders. Each must lie strictly inside the parent mapping. Keep `root` relative to the workspace. Include both mappings when resolving plugin files. A boundary covers the plugin's source, descriptor and assets together. Sibling folders such as `Plugins/OpenVoxelExtra` stay with the parent.

If marker inspection is unavailable, the nested mapping is incomplete or the roots change, stop for the affected scope. Never fall back to the parent. The exclusion only guides ECU's selection. It does not edit ignore files, change tracking or authorize a provider operation.

### Choose a plugin dependency for a Lore host

Use the confirmed owner and the mapping at the exact plugin path. Stay read-only. A folder under `Plugins/` and a Lore host alone cannot establish how the dependency is supplied.

- **Independent Git checkout.** A GitHub plugin such as OpenVoxel stays in Git. Keep the parent exclusion and use the Git restoration plan below. A GitHub URL cannot be a Lore Link. A [Link target](https://epicgames.github.io/lore/reference/lore-cli-commands/#lore-link-add) must be a Lore repository on the same Lore remote as the host.
- **Lore Link.** Use a Link when the plugin revision should travel with the project. For the selected parent revision, verify the linked repository, source path, mount path and exact revision recorded in the parent. In UE 5.9 LoreCore, compare the committed pin with the Link entry's `GetRevision()`. Keep a staged change or a newer remote revision separate. Never substitute the branch tip for the pin. If the pin or mapping is uncertain, stop and report it.
- **Lore Layer.** Use a Layer for a local development overlay. A fresh clone lacks the Layer configuration. Report separate restoration on each workstation, including the source repository, source path, target path, observed revision and any metadata matching rule. Check for local work before proposing restoration. If every clone needs the plugin, flag a Layer alone as insufficient.

Use authorized [Link and Layer evidence](https://epicgames.github.io/lore/explanation/system-design/) for the selected workspace. Missing or conflicting evidence leaves the affected dependency unresolved. Never pass a Lore mount to the Git planner or automatically create a repository, add a mount or update a pin.

### Plan plugin dependency restoration

Reuse the agreed repository and plugin location. If the user wants to save the dependency, put one portable record in the existing milestone handoff under **Decisions**. This example uses a fictional repository and commit.

```json
{
  "host": "Harbor.uproject",
  "engine": "5.9",
  "plugin": "Plugins/OpenVoxel/OpenVoxel.uplugin",
  "provider": "git",
  "repository": "studio/OpenVoxel",
  "usage": "development",
  "revisionId": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "versionName": "0.1.0",
  "content": true,
  "requiresBuild": true
}
```

Use `development` for an active checkout or `pinned` for a fixed source dependency. Record the full approved Git commit in both cases. A branch or descriptor version alone cannot reproduce the checkout. Track local edits separately under **Progress**. Keep credentials, remote URLs and machine-specific paths out of the record.

With permission to inspect local markers, run `node "${ECU_ROOT}/scripts/version-control.mjs" --restore-plan --detect`. Supply JSON on standard input with the absolute `project`, optional `workspace`, the two `confirmed` mappings above adjusted for the workspace, and the record as `dependency`. Omit paths, operations and approvals.

- If the plugin folder is absent, omit `evidence`. Keep its confirmed Git mapping and the parent exclusion.
- For an existing checkout, supply independent `evidence` with absolute `project`, `workspace` and Git `root`, `provider: "git"`, the observed `repository` and full `revisionId`, `freshness: "current"`, `complete: true` and a `changes` array. Use an empty array only when the entire checkout is clean, including staged, untracked, conflicted and unsaved work. Never copy the desired revision into the observation.

`matched` means the clean checkout, commit and descriptor agree. `restore-plan` describes how to obtain and verify the recorded commit in an empty checkout while preserving any existing copy. `blocked` means stop and explain the missing evidence, conflicting information or local work. None of these outcomes downloads, builds, switches or replaces a plugin. Any such action needs separate approval.

### Plan one asset destination

Reuse the confirmed project and repository choices. Respect an existing plugin or game destination without asking again. For a new asset, use the stated intent. Ask only if either destination is plausible and the choice would change the work.

> Should M_Terrain be reusable in OpenVoxel or specific to this game?

Run `node "${ECU_ROOT}/scripts/version-control.mjs" --asset-plan` with the absolute `project`, optional `workspace`, confirmed mappings and one `asset` object on standard input. Add `--detect` with permission to verify nested markers. Omit `paths`, operations and approvals. For example, the asset portion of a development request could be

```json
{
  "asset": {
    "plugin": "Plugins/OpenVoxel/OpenVoxel.uplugin",
    "purpose": "development",
    "scope": "reusable",
    "path": "Materials/M_Terrain.uasset",
    "references": ["/OpenVoxel/Textures/T_Rock"]
  }
}
```

- Use `development` or `both` for an active plugin development host. For `consumer` or `demo`, direct reusable changes to a confirmed development checkout. Omit unknown choices and ask only the returned question.
- Supply a literal `.uasset` or `.umap` path relative to Content. With the mappings above, `reusable` resolves this example to `/OpenVoxel/Materials/M_Terrain` in Git. Scope `project` resolves it to `/Game/Materials/M_Terrain` in Lore, even if it uses a plugin texture.
- Include known package references. For reusable assets, the helper flags supplied `/Game/` references and script references to modules declared by the project. It does not inspect asset binaries or verify live mounts. Stop for missing evidence or custom mounts.
- Show the reason, package, project-relative file and repository for `planned`. On `clarify` or `unresolved`, stop before creation. The plan grants no permission to create, overwrite, stage or check out anything.

## Select a connection and report capabilities

Either Git or Lore can manage the whole project, including C++ and assets. A mixed project needs explicit mappings. Never choose a provider by file extension. An external agent can use the same approved Unreal MCP connection as the in-editor assistant, or a separately authorized native client.

Use `node "${ECU_ROOT}/scripts/version-control.mjs" --capabilities` with the selection above. Add `--status` to include the independent file report. Supply the existing `evidence.project` and `evidence.files` described below, plus the absolute `evidence.workspace` matching the selected workspace. Each file row needs its own confirmed path, provider and absolute root. Supply one verified `connection` per row. Never send credentials, URLs, raw command lines or unfiltered provider responses.

- **Unreal MCP.** Bind the intended `editorInstance` on the request to the observed `connection.instance`. Set `evidence.editorProvider` to the independently verified provider ID, such as `plastic` for Plastic SCM. The tool list and QueryProvider flags alone cannot identify the active provider. Use the actual UE 5.9 version, the two QueryProvider flags and the qualified tool names mapped to their verified access modes. Include only usable schemas. Confirm checkout support separately, including project settings and Lore's current state.
- **Native client.** Use `via: "native"` only for an independently approved route. Confirm that the client can access the mapped workspace and supply only verified operation labels. Client IDs are `git`, `git-lfs`, `lore`, `p4`, `svn` and `cm` (Plastic SCM). Git LFS locks require their own evidence. Installation or a marker alone cannot establish availability. Supply a verified `engineVersion` for a custom engine association.
- **Both.** `authorized` means the client is approved for inspection. Set `restricted` to false only after checking access and use `current` only for fresh matching evidence. On a missing, filtered, stale or failed result, stop the affected operation. Never reconnect or substitute a different client to bypass a restriction.

For example, a connected editor's file row could contain this `connection` object.

```json
{
  "via": "unreal-mcp",
  "instance": "yard-editor",
  "engineVersion": "5.9.0",
  "authorized": true,
  "restricted": false,
  "freshness": "current",
  "query": { "Enabled": "Yes", "Connected": "Yes" },
  "checkoutSupported": true,
  "tools": {
    "SourceControl.SourceControlHelpers.QueryStates": "Read",
    "SourceControl.SourceControlHelpers.CheckOut": "Write"
  }
}
```

For a separate native Lore request, the same field could look like this.

```json
{
  "via": "native",
  "client": "lore",
  "available": true,
  "authorized": true,
  "restricted": false,
  "freshness": "current",
  "operations": ["status", "history", "commit"]
}
```

Each file's `capabilities` gives a route or a reason for stopping. The `reads` and `changes` lists describe possible operations only. Missing entries are unverified or unsupported. A read annotation can still involve network access, validation or loading content. A listed operation can have wider scope than the file, particularly `SubmitChanges`, which includes all eligible pending files. Lore's `Add` can refresh status without adding a file. The capability report never contacts a provider, launches a client or authorizes any operation. File conflicts, locks and unsaved edits still require separate checks.

## Review submission boundaries

Use one read-only review per Git or Lore repository. Keep a confirmed independent plugin with its own repository, including its assets. Reuse the known mapping. Ask only about a new or conflicting boundary. Give each repository its own preview and obtain separate approval before any change.

With permission to check local markers and the proposed files, run `node "${ECU_ROOT}/scripts/version-control.mjs" --submission-review --detect`. Reuse the absolute project, workspace and confirmed mappings above. Supply `paths` as the exact intended project-relative file list. Build `evidence` from the current provider observation, including any pending files outside the intention. For example, a host review might include this evidence.

```json
{
  "project": "/work/Yard/Yard.uproject",
  "workspace": "/work/Yard",
  "provider": "lore",
  "root": "/work/Yard",
  "freshness": "current",
  "complete": true,
  "files": [
    { "path": "Yard.uproject", "tracking": "untracked" },
    { "path": "Plugins/OpenVoxel/Content/M_Terrain.uasset", "tracking": "ignored" }
  ]
}
```

- Supply every candidate the proposed action could include. Mark new files `untracked`, pending changes to existing files `tracked`, and pre-existing staging `staged`. Report `ignored` only when the provider confirms exclusion. Never infer it from a missing row. Do not mark the list complete if pending files, external packages or plugin boundaries remain unknown. Never scan, refresh, stage or unstage to fill gaps in a read-only request.
- The helper compares ownership and checks the shared root `.loreignore` or `.gitignore` for direct directory exclusions such as `/Plugins/OpenVoxel/`. It treats complex coverage or a later re-inclusion as unverified. A rule cannot remove a staged or tracked candidate. The helper never edits ignore files.
- Report the exact candidates and any unprotected folders. Stop on `blocked`. Preserve unexpected files and existing staging. Flag generated or local-only files and sensitive settings by path only. The helper checks common credential assignments in intended UTF-8 configuration files up to 1 MiB. It cannot certify that a repository contains no secrets.
- `reviewed` means the supplied set matched the intended owner and files. It grants no authority to stage, commit or submit. Recheck changes to the set before any separately approved action. If a submission tool cannot limit the operation to the approved files, stop.

## Read-only file status

For a status request, use `node "${ECU_ROOT}/scripts/version-control.mjs" --status` with the same selection on standard input. Use only evidence for this project, workspace and edit. The report never queries a provider, refreshes a cache, connects to Unreal or changes files. Never initialize, reconnect, sync, check out, stage, save or submit to complete a report.

1. Reuse current results first. For a missing fact, use only an already approved project connection and a verified read schema under `${ECU_ROOT}/skills/unreal-mcp/SKILL.md`. Confirm the provider independently. `SourceControl.SourceControlHelpers.QueryProvider` can contact a server. `QueryStates` can refresh caches and contact the provider. Require permission for those effects. If the provider is disabled or offline, stop that read. Do not infer a provider from tool availability.
2. Add `evidence` with the same absolute `project` and a `files` array. Bind one row per project-relative `path`, confirmed `provider` and absolute provider `root`. Match results by filename, never by order. Use only safe owner aliases. Omit credentials, remote addresses and unrelated paths.
3. For World Partition edits, add `externalPackages` mapping each affected target to its confirmed project-relative external actor and object package paths. Use `null` for unknown coverage and `[]` only for confirmed empty coverage. Apply the same provider mapping to each package. Do not infer their status from the map.

Each row has independent observations. Set `freshness` on each to `current` only for a successful result matching the latest workspace and editor state. Use `stale`, `offline` or `unavailable` when appropriate. Leave missing evidence absent.

- **File state.** In `state.query`, supply the matching UE 5.9 `QueryStates` row. Preserve the absolute `filename`, `checkedOutOther` alias and boolean fields in lower camel case without the C++ boolean prefix, including `isValid`, `isUnknown`, `isSourceControlled`, `isCurrent`, `isModified`, `isAdded`, `isDeleted`, `isIgnored`, `isConflicted`, `isCheckedOut` and `isCheckedOutOther`. Never fill missing flags with false. A checkout does not establish an exclusive lock.
- **Git staging.** For Git, use `state.gitXY` instead of `state.query` when an existing Git porcelain v1 record is available. Preserve both columns including spaces. Use `clean` only for a verified tracked, unchanged file. A missing row alone is insufficient. No automatic Git commands.
- **Git ownership and revision.** UE 5.9's bundled Git provider marks tracked files as checked out and returns `isCurrent` without comparing the remote. For both Git input formats, report checkout as `unsupported` and the remote revision as `unknown`. Keep local changes and conflicts visible. Use separate, current Git LFS evidence for lock ownership. Never fetch to fill this gap.
- **Editor.** Set `editor.dirty` from the exact package in the current editor. Disk status cannot establish whether editor work is saved.
- **Lock.** Use `lock.source` of `provider` or `git-lfs` with a confirmed `state` of `self`, `other` or `unlocked`. Include `owner` for someone else's lock if known. Only explicit project policy or verified capability evidence can supply source `policy` with state `not-required` or `unsupported`. Cached lock evidence is stale until verified.

For example, a supplied staged Git row within `evidence.files` could look like this.

```json
{
  "path": "Source/Door.cpp",
  "provider": "git",
  "root": "/work/Harbor",
  "state": { "freshness": "current", "gitXY": "M " },
  "lock": { "source": "policy", "freshness": "current", "state": "not-required" }
}
```

Show the relative path, provider, local and unsaved work, checkout and lock owners, conflicts, evidence source and freshness. Explain each `attention` reason and any external packages in `affectedBy`. Hold only the decisions affected by a conflict, existing work or missing evidence. Preserve unrelated staging. No report authorizes an edit.

### After an interrupted read

1. Report what was confirmed, what is unchanged from the last matching observation and what remains unknown. If the provider is offline, mark its lock status unknown even when the response also contains an error and a previous result said unlocked. Keep independent editor observations visible.
2. There is no automatic retry. Once the original connection is available and the read is authorized, obtain fresh evidence for the affected files only. Match the project, workspace, provider and paths again. Run the same read-only report with that evidence. If a write may have been attempted elsewhere, leave its outcome unknown until verified. Never replay it.
3. If a newer edit or another user's lock appears, stop recovery for that edit and explain what changed. Preserve pending and staged work. Never force an unlock, reset, clean up, merge binary assets or roll back changes to clear a report.

## Preview and approval

Use this review only when the user requests a proposed checkout, lock or addition. Normal selection and status requests stay read-only. The helper compares the user's decision with fresh observations. It cannot authenticate the user or perform an operation.

1. **Prepare.** Start with the confirmed selection, connection and status evidence above. Use one exact `operation` from the selected route's `changes` list. The preview accepts `CheckOut` or `Add` through Unreal MCP and `checkout`, `lock` or `add` through a native client. Skip Lore's Unreal MCP `Add` because it can return success after a status refresh alone. Native Lore and Git `add` would stage a new file. Never include commit, submit, push or a second operation.
2. **Bind the observations.** Set `evidence.actor` and `evidence.workspaceId` to stable, non-secret aliases for the current user and workspace including its branch. Supply `evidence.observedAt` as the UTC timestamp of the observation in ISO format with milliseconds. Each row needs a current `state.revisionId` string, even when the provider still reports "current". For a new file, identify the baseline revision. A Git commit ID alone cannot establish remote freshness. Use canonical project-relative paths with forward slashes. Include every affected external package and explicitly confirm coverage for maps.
3. **Preview.** Run `node "${ECU_ROOT}/scripts/version-control.mjs" --preview` with the request on standard input. Show the complete returned `preview` to the user, including identity, operation, exact files, ownership, revisions, expected effect and recovery limits. Keep that exact object only for this decision. Ask for explicit approval and wait. Never infer consent from the task, a prior approval or a provider connection.
4. **Cancel or review.** On cancellation, pass `{"approval":{"decision":"cancel"}}` to `node "${ECU_ROOT}/scripts/version-control.mjs" --approval`. Do not refresh or retry. On explicit approval, obtain a newer independent observation through the same authorized route. Never just advance the timestamp. Send the refreshed request with `approval.decision` set to `approve` and `approval.preview` set to the unchanged displayed object. If a fresh read is unavailable, stop.
5. **Stop at the result.** A refusal invalidates the decision. Explain the reason and require a new preview for any changed request. An approved result confirms the exact match only. All results have `readOnly: true` and `executed: false`. Discard the decision after reporting it. Never pass it to a shell, MCP tool or another agent as a reusable grant.

## Apply one local SVN or Lore operation

Confirm permission to check local markers before starting the interactive session. Apply rechecks ownership along the requested paths before preview and again on approval. A new nested repository or an unresolved boundary stops the request.

Use only for an explicit request to change one existing file through an independently authorized native client on UE 5.9 Win64. Keep all other routes read-only. Never take an executable path from the project or switch routes to bypass restricted Unreal MCP access. Both pilots require a trusted local working copy. For both providers, `checkout` and `lock` each request one lock on a tracked file. Never steal a lock or run a second lock operation after checkout.

- **SVN** uses the bundled client. `UE_ENGINE_DIR` must identify the installation root containing `Engine`. Set `evidence.repository` to the absolute local directory of the trusted `file://` repository, distinct from the working copy. Supply the file's SVN base revision as `state.revisionId`. For `add`, use the current versioned parent's base revision. SVN schedules the untracked file for addition.
- **Lore** requires a running local server and an existing configured repository. `ECU_LORE_BIN` must identify the trusted directory containing `lore.exe` outside the working copy. Use the exact `lore://127.0.0.1:<port>/<repository>` as `evidence.repository`, the configured identity as `evidence.actor`, the current branch name as `evidence.workspaceId` and its current revision number as the string `state.revisionId`. Native `add` stages only the named new file. Stop on a disconnected server or unverified identity. Never start a server or change login settings during Apply.

For SVN, label `actor` as a supplied alias (`actorSource: "supplied-alias"`). A verified lock means the working copy and repository have matching lock tokens. The alias does not authenticate an SVN account. Never display the tokens.

For Lore, Apply reads the local Link and Layer lists offline before preview and again before acting. Stop if the target overlaps a mount or either inventory cannot be verified. Review the dependency separately. Keep the mount and its revision unchanged.

1. Confirm the repository, workspace and target first. If the user authorizes an interactive operation, run `node "${ECU_ROOT}/scripts/version-control.mjs" --apply` alone. Keep the process open. Send one line of JSON using the preview request above, without an approval. Include the provider details above and a current editor observation for packages. Stop if any required observation is missing.
2. Show the returned preview, including the repository, exact file, action, expected effect and recovery limits. Wait for the user's decision. Cancellation sends `{"decision":"cancel"}` or closes input. Never reuse a read-only approval result.
3. Only after the user explicitly approves that preview, independently refresh the evidence including editor state. Send one more JSON line containing exactly `decision` set to `approve`, the displayed `id` and the new `evidence` object. A changed file, lock, workspace, revision or unsaved package ends the request. No cross-session approval is accepted.
4. Report success only for `verified`. SVN must confirm the same lock in the working copy and repository, or report the file scheduled for addition. Lore must confirm the lock on the exact path for the selected identity and branch, or report the new file staged for addition. On `unknown`, the action might have taken effect. Stop and inspect the outcome before further work. Never retry automatically, unlock, revert or submit.

## When to commit

The remaining guidance applies only to confirmed Git paths.

- **Only when the user asks.** Never commit, push, tag, rebase or force-push on your own.
- **Before a risky step** (a refactor, a mass rename, a CoreRedirect), suggest a commit as a recovery point, and wait for the answer.
- One logical change per commit. Don't mix formatting-only changes with behavior changes.

## Commit messages

Use conventional commits: `<type>: <what changed>`, in the imperative, under about 72 characters.

| Type       | For                                                |
| ---------- | -------------------------------------------------- |
| `feat`     | A new tool, command, feature or asset type         |
| `fix`      | A bug fix                                          |
| `refactor` | A change in structure with the same behavior       |
| `test`     | Tests only                                         |
| `docs`     | Documentation only                                 |
| `build`    | `Build.cs`, `.uplugin`, `.uproject`, build scripts |
| `chore`    | Everything else, such as config or tooling         |

Add a body when the reason isn't obvious: why, and anything a reviewer must know, such as CoreRedirects added or assets that need resaving.

Examples:

- `feat: add AssetAuditor texture size check`
- `fix: unregister details customization on shutdown`
- `refactor: move texture scan out of SAuditPanel`

## What never goes in git

- **Generated folders:** `Binaries/`, `Intermediate/`, `Saved/`, `DerivedDataCache/`, `.vs/`, `*.sln`, and generated project files, for the project and for every plugin. Check `.gitignore` covers them.
- **Secrets:** API keys, tokens and passwords, including in `Config/*.ini`. Per-user settings belong in `Saved/Config/`, which is ignored.
- **Large binary files without Git LFS:** `.uasset` and `.umap` files are binary. In projects that keep content in git, track them with Git LFS, and consider LFS file locking so two people don't edit the same asset.

## Before committing

Check, and tell the user about anything that fails:

- the build succeeds, and the plugin's tests pass;
- `git status` shows no generated files or secrets;
- renamed reflected code has its CoreRedirect in the same commit.
