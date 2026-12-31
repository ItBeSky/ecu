# Project version control and Git commits (ECU)

## Select the provider for a UE 5.9 project

Start read-only. At the first version control decision, use the user's confirmed choice for this project, workspace and paths. If it is missing, ask once for the unresolved scope. Skip this question for unrelated work.

> Which system manages these files? Choose Lore, Git with or without LFS, Perforce, SVN, Unity Version Control (Plastic SCM), another system or none. If code and assets use different systems, which folders does each manage? If you're unsure, I can check local markers.

- Keep the answer in this session. Reuse it without a second prompt for the same scope. Reconfirm a changed project, workspace, mapping or conflicting editor provider. Only record a preference in the existing plan handoff if requested. Never carry over credentials or approval.
- Map each path separately, including the project file, config, plugins and external actor packages when involved. For example, Git for `Source` and Lore for `Content` leaves `Plugins` unresolved. Ask one question naming the affected plugin before any provider query. Never pick the longest of overlapping mappings.
- GitHub Desktop is a Git client. LFS is a Git extension. An installed UE plugin, tool listing or parent repository alone cannot identify the owner. Keep another system manual. For none, skip provider commands and mention the missing recovery point before risky work.
- Choosing a provider does not authorize setup, connecting, changing settings, checking out, saving or submitting. Never run a provider command to discover the choice.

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
