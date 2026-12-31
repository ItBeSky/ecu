# Version control for Unreal projects

**Draft for review · ECU 0.14.1 baseline · Unreal Engine 5.9**

ECU should ask which version control system manages the files involved, show what could affect the user's work, and stop before changing version control state. This plan applies to existing projects as well as projects created with ECU. It proposes no change to how ECU itself is developed or released.

**First milestone (Recommended)** — Produce a read-only report for one real task, such as checking whether a Blueprint is safe to edit. Phases 1–3 define that milestone. Only consider a write operation after the report works and a user needs that specific operation. No release version is assigned.

**Example report for a mixed project**

> You confirmed that Git manages the source code and Lore manages the assets. The editor shows unsaved changes in `Content/Doors/BP_Door.uasset`. Lore is offline, so I couldn't verify the lock owner. I stopped before editing the Blueprint. Your staged C++ changes are untouched.

## What already exists

ECU's [Git guidance](../skills/unreal-standards/references/git-workflow.md) covers recovery points, commits on request, generated files, secrets and Git LFS. Its [editor scripting guidance](../skills/unreal-standards/references/python.md) already checks locks, destination conflicts and unsaved changes. [Unreal MCP](../skills/unreal-mcp/SKILL.md) covers discovering the tools available to a particular editor session.

The gap is deciding which system owns each path and reporting what ECU can actually establish before an edit. Start with one shared reference in `skills/unreal-standards/references/`. Link it from the existing workflows that need it. Decide whether a dedicated skill is warranted only if a standalone version control request cannot be handled reliably there.

## How ECU should ask

Ask at the first version control decision for a project. If the user already identified the provider and scope, use that answer. Avoid prompting during unrelated work.

> Which system manages these files in this Unreal project? Choose Lore, Git with or without LFS, Perforce, SVN, Unity Version Control (Plastic SCM), another system, or none. If code and assets use different systems, tell me which handles each. If you're unsure, I can check local project markers first.

- **One provider.** Confirm the project and relevant paths. GitHub Desktop is a way to use Git. Git LFS is an extension. Neither determines asset ownership.
- **Mixed project.** Ask for a path mapping, such as Git for `Source/` and Lore for `Content/`. Resolve `Config/`, the project file, nested plugins and external packages when touched. Leave unmapped or overlapping paths unresolved.
- **Unsure.** Offer a local check of marker names and already available editor information. Present likely choices for confirmation before provider commands. Never select Git because it happens to be installed.
- **Other or none.** Respect the choice. Give manual guidance for an unfamiliar provider. For an unmanaged project, skip provider commands and explain the lack of a version control recovery point before risky work. Never initialize anything automatically.

Remember the answer for this project and session. Persist a preference only on request in an approved project-specific location. Store no credentials or approvals. Reconfirm if the workspace, relevant mapping or editor provider changes. Provider selection alone grants no permission to connect, change settings or write.

## Provider evidence to collect

These are investigation targets. Documentation, local installation, an active connection and a successful query are different levels of evidence.

| Candidate                                                                                                           | Evidence to look for                                                                                                                                                    | Limit to report                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [Lore in Unreal Editor](https://epicgames.github.io/lore/tutorials/getting-started-with-lore-for-unreal-editor/)    | A `.lore` directory, the active editor provider and the actual status, history and pending-change tools                                                                 | The integration is experimental. An installed plugin or `.loreignore` alone does not establish a connection.                       |
| [Git](https://git-scm.com/docs/git-status) and [worktrees](https://git-scm.com/docs/git-worktree)                   | Resolve the correct root, including a `.git` file. Separate staged, unstaged, untracked, ignored and conflicted paths. Evaluate `--no-optional-locks` for local status. | Local status cannot establish current remote state. Do not fetch, refresh the index unnecessarily or run project-provided helpers. |
| [Git LFS](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-locks.adoc)                                 | Check effective tracking rules and whether the expected binary is present. Verify locks separately when needed.                                                         | A pointer is insufficient for asset editing. A lock query may contact the server.                                                  |
| [Perforce](https://help.perforce.com/helix-core/server-apps/cmdref/current/Content/CmdRef/p4_fstat.html)            | Confirm the workspace mapping, local and head revisions, changelist, open files and lock owner.                                                                         | A configuration marker is only a hint. Another user's open file and an exclusive lock have different meanings.                     |
| [Subversion](https://svnbook.red-bean.com/en/1.8/svn.ref.svn.c.status.html)                                         | Identify the working copy and distinguish local changes, conflicts and repository lock information.                                                                     | Local status alone cannot rule out a repository lock. Verify the installed client's behavior.                                      |
| [Unity Version Control (Plastic SCM)](https://docs.unity.com/en-us/unity-version-control/vcs-plugins/unreal-plugin) | Confirm the Plastic SCM provider, workspace, branch, changeset, pending files and lock owner for the target.                                                            | The bundled UE 5.9.0 plugin lists Win64 and Linux. Verify actual workspace access and lock rules before relying on checkout state. |

Epic describes [Lore and Unreal MCP in UE 5.9](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-9-release-notes) and [the editor's Perforce and SVN support](https://dev.epicgames.com/documentation/unreal-engine/source-control-in-unreal-engine?application_version=5.9). Verify the current session's tool names, access modes, arguments and responses before relying on them.

**Lore submission boundary.** Epic's [editor tutorial](https://epicgames.github.io/lore/tutorials/getting-started-with-lore-for-unreal-editor/) says MCP submission covers every eligible pending file. A request to submit one Blueprint could include a teammate's unrelated map edits in the same workspace. Keep submission manual if ECU cannot enforce the exact approved set at execution time. Never remove unrelated edits to make a submission fit.

## Delivery plan

Phases 1–3 and 5 are complete in the local working copy. Phase 4 is deferred. Phase 5 covers interrupted reads, preservation and delivery only. Use disposable data for any future operation that changes state.

### Phase 1 — Verify what ECU can read

Compare the released guidance, provider documentation and installed UE 5.9 interfaces. Use only approved existing connections for live reads. Record each capability as documented, observed, unavailable or unverified, including whether it needs network access. Do not install clients, start servers, change providers or create repositories.

1. **Coverage.** Trace each item in the provider table to an existing ECU rule or a concrete gap. Identify the smallest shared change that closes each gap.
2. **Editor discovery.** Compare available UE 5.9 and Unreal MCP interfaces with the documented Lore workflow. Record which reads are actually exposed and which would require a connected project.
3. **Read boundary.** For each proposed read, identify local effects, network needs and failure behavior. Exclude any query with unverified side effects from automatic use.

**Done when** the evidence table names the supported reads, unknowns and exact blockers. A missing live connection cannot count as a successful live check.

#### Phase 1 evidence

**Coverage (previously passed).** The UE 5.9.0 Win64 installation at CL 61469031 includes Perforce, Subversion, Git (beta), Lore (experimental) and Unity Version Control (Plastic SCM). Git LFS extends Git. A bundled provider may be inactive or unavailable on another platform. Check the selected project before offering an operation.

**Editor discovery (passed).** The running editor's project had an enabled `unreal-mcp` entry. The separate ECU checkout had none. Use the intended [project's Codex configuration](https://developers.openai.com/codex/mcp) and verify the editor identity before discovery. Keep that connection scoped to the project.

Unreal advertised 42 methods under `SourceControl.SourceControlHelpers`. All ten methods below had read-only annotations. Only `QueryProvider` was invoked. It returned `Enabled=No` and `Connected=No`. No connected provider, file state, history or lock result was verified. The shared toolset can be visible while source control is disabled.

**Read boundary (passed by inspection).** The following limits come from the live schemas and UE 5.9.0 source in `SourceControlHelpers.cpp` and the provider implementations. A read-only annotation can still allow a network request or refresh a cache.

| MCP read                                    | Effects and prerequisites                                                                                                                                 | When to stop                                                                                                             |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `QueryProvider`                             | Reads provider status. The disabled provider returns local flags. Lore uses cached status. Perforce can open a connection for a configured workspace.     | Withhold automatic calls if network effects are unclear. Disabled or disconnected means current server state is unknown. |
| `QueryStates`, `GetAssetSourceControlState` | Refresh file or asset state through the provider. This can update caches and contact a server.                                                            | Missing, stale or failed results cannot establish editability or lock ownership.                                         |
| `QueryHistory`, `ListAssetRevisions`        | Request provider history for a file or asset. A refresh can contact the server and populate history caches.                                               | An error or unavailable provider leaves history unknown. Never load or download a revision as a fallback.                |
| `GetCheckedOutAssets`                       | Refreshes opened files and returns only mounted packages. It can contact the provider.                                                                    | Never treat the result as the full set of files eligible for submission.                                                 |
| `ListChangelists`, `GetChangelistFiles`     | Refresh pending changelists and file state. Perforce and Plastic SCM advertise changelists. Lore, Git and SVN report no changelist support in this build. | Unsupported or failed reads cannot establish an empty pending set.                                                       |
| `QueryBranch`, `QueryWorkspaceRevision`     | Require an available provider and support for each operation. Lore can query branch details and reads the workspace revision from its local cache.        | Treat branch queries as potentially online. The workspace revision cannot establish the latest server revision.          |

For local inspection, limit automatic reads to confirmed project markers and already available evidence. [Git status](https://git-scm.com/docs/git-status) can update the index. Suppressing optional locks does not rule out filters or other helpers. Keep unverified commands manual. [Git LFS lock caches](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-locks.adoc) and Plastic SCM's cached locks can be stale. Perforce file state and SVN server updates may require network access. A disabled provider, unknown side effect or failed refresh ends the dependent read without setup or retry.

### Phase 2 — Confirm the provider and file scope

Add the selection rules to the shared guidance. Reuse [planning handoffs](../skills/plan/SKILL.md) for an agreed project choice when requested. Keep detection local and opt-in. Resolve paths against the selected project and workspace before using them.

1. **Known project.** A project created outside ECU with a confirmed Git worktree uses the correct root and does not prompt twice.
2. **Mixed ownership.** Git source and Lore content stay separate. A plugin with an ambiguous owner triggers one specific question before any provider query for it.
3. **Unknown or unmanaged.** Missing markers, a declined suggestion or an explicit choice of none cause no setup, connection, persistent preference or silent fallback.

**Done when** each requested path has a confirmed provider, an explicit unmanaged choice or a stated reason to stop.

#### Phase 2 evidence

The [shared provider selection rules](../skills/unreal-standards/references/git-workflow.md) use the [local helper](../scripts/version-control.mjs). The caller supplies the current project's confirmed choices. The helper stores nothing. Marker detection requires `--detect`. Planning, review, build, module and editor scripting guidance point to the same rules.

All three [selection checks](../tests/version-control.test.mjs) failed before the helper existed and passed with the implementation. The fixtures use temporary UE 5.9 project descriptors and local marker files. No editor, provider process or model evaluation was involved.

1. **Known project — pass.** The confirmed Git worktree resolved to the directory containing the `.git` file. Reusing that root returned the same result without another question.
2. **Mixed ownership — pass.** Git source and Lore content kept distinct roots. Only the ambiguous plugin prompted a question. Overlapping scopes and paths outside the project stayed unresolved.
3. **Unknown or unmanaged — pass.** Missing markers produced no selection. Local hints for Perforce, SVN and Plastic SCM required opt-in. Declining stopped the prompt. Choosing none marked the path unmanaged. No setup or preference files appeared.

### Phase 3 — Report file status without changing it

Use only the reads validated in Phase 1. For each target, show the relative file, provider, local changes, unsaved editor state, lock or checkout owner, conflicts, freshness and evidence source. Distinguish unknown from unlocked and unsupported from unnecessary. Include affected external actor packages for World Partition edits when relevant.

1. **Clean target.** A known asset with current evidence reports the applicable checks and leaves files, staging, pending changes and editor packages unchanged.
2. **Existing work.** A dirty Blueprint, an unrelated staged file and a conflicting external actor package are distinguished. The report identifies the affected edit and preserves all existing work.
3. **Missing evidence.** An offline server, stale lock result or unavailable editor query yields an explicit unknown and blocks only the decision that depends on it. No automatic reconnect occurs.

**Done when** a user can tell which files need attention and why. Stop here for review. The report carries no approval to edit, save, check out or submit.

#### Phase 3 evidence

The [selection helper](../scripts/version-control.mjs) now accepts `--status`. The [reporting code](../scripts/lib/version-control-status.mjs) uses previously obtained evidence and the same confirmed project mappings. The [usage guide](../skills/unreal-standards/references/git-workflow.md) explains file, editor and lock evidence. No command acquires locks or opens a provider connection.

All three [status checks](../tests/version-control-status.test.mjs) failed before the reporting option existed and passed after implementation. Each used disposable project files, simulated staging and pending records, and supplied UE 5.9 evidence. File snapshots matched before and after each report. No connected provider or live editor was tested in this phase.

1. **Clean target — pass.** The report showed a clean package, current file evidence, no conflict and the user's own checkout and lock. No work changed.
2. **Existing work — pass.** Unsaved Blueprint work stayed separate from an unrelated staged Git file. An external actor conflict and another user's ownership flagged the affected map edit. The map's own local status remained clean.
3. **Missing evidence — pass.** Offline, stale, mismatched and absent observations stayed unknown. An offline provider overrode a contradictory unlocked result. Missing lock evidence stayed distinct from no checkout, unsupported locks and unnecessary locks. Independent evidence remained visible.

### Phase 4 — Pilot one approved operation, if needed

**Deferred.** No provider writes are implemented or authorized. The criteria below apply only if the user later requests a specific operation.

Choose one provider and one requested action supported by the evidence, such as checking out one disposable asset. Show the project, provider, workspace, exact paths, expected effect and recovery limits. Obtain explicit approval for that action. Recheck the inputs immediately before execution and verify the result independently.

1. **Decline.** Cancelling the preview leaves the workspace and provider unchanged.
2. **Approve.** Only the approved action affects the named target. Before-and-after evidence shows unrelated work and pending files are preserved.
3. **Changed state.** A new lock, changed revision, dirty package or expanded file set invalidates the preview. Refuse the action and explain the difference.

**Done when** all three cases hold for that operation. Approval does not extend to saving, staging, committing, pushing, submitting, syncing, reverting or unlocking. Each additional action needs separate justification and scope.

### Phase 5 — Verify recovery and document the limits

Verify recovery from interrupted reads only. Do not treat Unreal Undo as a way to reverse a provider operation.

1. **Interrupted request.** Re-read state after a timeout. Report confirmed, unchanged and unknown results separately. Never repeat a possible write blindly.
2. **Preservation.** A newer edit or another user's lock stops recovery. No forced unlock, reset, cleanup, binary merge or automatic rollback occurs.
3. **Delivery.** Check the same examples against the guidance delivered to Codex, Claude and Antigravity. Verify portable paths and consistent limits. Follow ECU's [evaluation guidance](skill-evaluations.md) and identify any untested client or platform.

**Done when** the documentation describes only verified behavior, lists unsupported cases and explains how to resume safely. Update user-facing guides, translations and the changelog only for behavior actually delivered.

#### Phase 5 evidence

The [three recovery checks](../tests/version-control-recovery.test.mjs) passed on Windows using disposable UE 5.9 project files and supplied observations. See [how to resume after an interrupted read](../skills/unreal-standards/references/git-workflow.md#after-an-interrupted-read).

1. **Interrupted request — pass.** A timeout with both an offline flag and an error previously reported an old unlocked result. The report now keeps the provider lock unknown. The independent editor observation stayed visible. A separate fresh observation confirmed the lock result and the staged file remained unchanged.
2. **Preservation — pass.** A newer unsaved edit and another user's lock each raised a warning. The package, unrelated source, staging and pending records matched their original snapshots. Recovery stops at the report.
3. **Delivery — pass.** The generated Codex, Claude and Antigravity packages resolved their guide and runtime paths. Each packaged helper passed the same interrupted-read and preservation examples. The English README and 17 translations link to the status guide. The changelog describes the read-only behavior under Unreleased.

The checks did not start a model, an installed client, a live editor or a provider server. Live provider responses and execution on macOS and Linux remain unverified. No recovery action changes provider state.

## Evidence and stopping rules

For each approved check, record the expected result, observed result, **pass**, **fail** or **blocked**, and a short redacted evidence reference. Record what changed, including any partial effect. Omit credentials, private server addresses and unrelated filenames. A blocked check ends with the missing prerequisite and the next decision. Keep dependent work paused.

This proposal leaves the deferred ECU queue, release automation and installed clients unchanged. It does not authorize running any phase.

## Milestone handoff

- **Progress** — Phases 1–3 and 5 are complete against ECU `v0.14.1` at `09d078a`. The Phase 5 evidence records three passing checks.
- **Decisions** — Keep version control read-only. Phase 4 is deferred. An offline error leaves provider locks unknown until a fresh read confirms them.
- **Next** — Review the read-only changes for inclusion in `dev`. Provider writes and release preparation remain outside this milestone.
