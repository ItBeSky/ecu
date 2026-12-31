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

> Which system manages these files in this Unreal project? Choose Git with or without LFS, Lore, Perforce, SVN, Plastic SCM, another system, or none. If code and assets use different systems, tell me which handles each. If you're unsure, I can check local project markers first.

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
| [Plastic SCM for Unreal](https://docs.unity.com/en-us/unity-version-control/vcs-plugins/unreal-plugin)               | Confirm the Plastic SCM provider, workspace, branch, changeset, pending files and lock owner for the target.                                                            | The bundled UE 5.9.0 plugin lists Win64 and Linux. Verify actual workspace access and lock rules before relying on checkout state. |

Epic describes [Lore and Unreal MCP in UE 5.9](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-9-release-notes) and [the editor's Perforce and SVN support](https://dev.epicgames.com/documentation/unreal-engine/source-control-in-unreal-engine?application_version=5.9). Verify the current session's tool names, access modes, arguments and responses before relying on them.

**Lore submission boundary.** Epic's [editor tutorial](https://epicgames.github.io/lore/tutorials/getting-started-with-lore-for-unreal-editor/) says MCP submission covers every eligible pending file. A request to submit one Blueprint could include a teammate's unrelated map edits in the same workspace. Keep submission manual if ECU cannot enforce the exact approved set at execution time. Never remove unrelated edits to make a submission fit.

## Delivery plan

Phases 1–3 and 5 are merged into `dev`. Phases 4A and 4B are complete locally. Phase 4C covers one local SVN or Lore operation at a time. All other provider routes remain read-only. Phase 5 covers interrupted reads, preservation and delivery only.

### Phase 1 — Verify what ECU can read

Compare the released guidance, provider documentation and installed UE 5.9 interfaces. Use only approved existing connections for live reads. Record each capability as documented, observed, unavailable or unverified, including whether it needs network access. Do not install clients, start servers, change providers or create repositories.

1. **Coverage.** Trace each item in the provider table to an existing ECU rule or a concrete gap. Identify the smallest shared change that closes each gap.
2. **Editor discovery.** Compare available UE 5.9 and Unreal MCP interfaces with the documented Lore workflow. Record which reads are actually exposed and which would require a connected project.
3. **Read boundary.** For each proposed read, identify local effects, network needs and failure behavior. Exclude any query with unverified side effects from automatic use.

**Done when** the evidence table names the supported reads, unknowns and exact blockers. A missing live connection cannot count as a successful live check.

#### Phase 1 evidence

**Coverage (previously passed).** The UE 5.9.0 Win64 installation at CL 61469031 includes Perforce, Subversion, Git (beta), Lore (experimental) and Plastic SCM. Git LFS extends Git. A bundled provider may be inactive or unavailable on another platform. Check the selected project before offering an operation.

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

#### Reusable plugins, phase 1 — Nested repository ownership (complete locally)

The [selector](../scripts/version-control.mjs) accepts an [explicit parent exclusion and matching child mapping](../skills/unreal-standards/references/git-workflow.md#confirm-an-independently-managed-plugin). This is an ECU ownership decision only. Provider tracking, ignore rules and project files stay unchanged.

The [three ownership checks](../tests/version-control-ownership.test.mjs) failed before implementation and passed afterward using temporary UE 5.9 project descriptors and local markers. Each compared the fixture before and after selection.

1. **One owner per file — pass.** The TestProject1 host and similarly named sibling stayed with Lore. OpenVoxel's descriptor, source and asset resolved to the nested Git worktree.
2. **Unconfirmed plugin — pass.** Two plugin files produced one question about the folder. The host remained resolved. Declining left the plugin unresolved.
3. **Refusal — pass.** Overlaps, a changed or missing marker, an incorrect root, traversal and metadata paths remained unresolved. Removing the Git marker did not transfer ownership to Lore.

#### Reusable plugins, phase 2 — Plugin purpose and asset ownership (complete locally)

The [asset planner](../scripts/lib/version-control-asset.mjs) uses the [confirmed ownership rules](../skills/unreal-standards/references/git-workflow.md#plan-one-asset-destination) for a proposed Unreal package. The [plugin guidance](../skills/unreal-standards/references/plugin-structure.md#reusable-plugin-ownership) distinguishes developing a plugin from consuming it. A development host can still own game-specific work.

All [three checks](../tests/version-control-asset.test.mjs) initially failed because the CLI lacked `--asset-plan`. They passed after implementation. The disposable UE 5.9 fixture's files and folder list stayed unchanged in every case.

1. **Reusable asset — pass.** The OpenVoxel material resolved to `/OpenVoxel/Materials/M_Terrain` under the plugin's Git root.
2. **Project asset — pass.** The same name with a plugin material reference resolved to `/Game/Materials/M_Terrain` under TestProject1's Lore root.
3. **Ambiguous asset — pass.** A development host alone did not determine ownership. The planner asked one question naming the asset, plugin and project, and returned no destination.

The checks verified planning only. No editor, provider commands, live package creation or dependency scan was involved.

#### Reusable plugins, phase 3 — Ignore rules and submission boundaries (complete locally)

The [read-only review](../scripts/lib/version-control-submission.mjs) compares the requested paths with a supplied, current submission inventory for one repository. It uses the [confirmed mappings and shared ignore rules](../skills/unreal-standards/references/git-workflow.md#review-submission-boundaries). Independent repositories require separate previews and approvals. No submission operation is added.

All [three checks](../tests/version-control-submission.test.mjs) initially failed because the CLI lacked `--submission-review`. They passed after implementation. Each compared the disposable project's files and folders before and after review.

1. **Exposed plugin — pass.** Lore listed a Git-owned OpenVoxel asset. The review blocked the mixed set and identified the missing host exclusion.
2. **Correct exclusion — pass.** A direct rule and an ignored provider record kept OpenVoxel out while retaining the intended host files, including a similarly named sibling.
3. **Unsafe scope — pass.** The review blocked existing staging, a populated test token, generated output, an unexpected file and already tracked plugin content. The token value stayed out of the report.

The checks used synthetic provider observations and real temporary files. They did not run provider commands, scan live projects or change ignore rules.

#### Reusable plugins, phase 4 — Dependency restoration (complete locally)

The [read-only planner](../scripts/lib/version-control-dependency.mjs) compares an agreed Git source dependency from the [existing handoff](../skills/unreal-standards/references/git-workflow.md#plan-plugin-dependency-restoration) with the host, plugin descriptor and supplied checkout evidence. It reports the desired and observed revisions separately. Restoration steps require separate approval before anyone acts on them.

All [three checks](../tests/version-control-dependency.test.mjs) initially failed because the CLI lacked `--restore-plan`. They passed after implementation.

1. **Matching dependency — pass.** The clean OpenVoxel checkout matched the recorded commit and descriptor. ECU returned no steps.
2. **Missing or incorrect dependency — pass.** Both an absent checkout and a different commit with the same version label produced a plan for the exact recorded revision.
3. **Local changes — pass.** Reported edits blocked replacement even at the wrong commit. ECU returned no steps and preserved the work.

Before and after snapshots of the temporary UE 5.9 project files and folders matched in every case. The checks used synthetic provider evidence. They ran no live editor, provider commands or installations.

#### Reusable plugins, phase 5 — Lore Links and Layers (guidance verified locally)

Three read-only checks compared [ECU's dependency guidance](../skills/unreal-standards/references/git-workflow.md#choose-a-plugin-dependency-for-a-lore-host) with Epic's documentation, the installed UE 5.9.0 Win64 LoreCore headers at CL 61469031 and Lore CLI 0.15.0+2910 help.

1. **GitHub dependency — pass.** The [Link target rule](https://epicgames.github.io/lore/reference/lore-cli-commands/#lore-link-add) and local `link add --help` require a repository on the host's Lore remote. ECU keeps GitHub-hosted OpenVoxel in Git with the parent exclusion.
2. **Recorded Link revision — pass.** [Lore's design, section 22.3](https://epicgames.github.io/lore/explanation/system-design/), describes a fixed revision in the parent. In `LoreEvents.h`, `FLoreLinkEntryEventDataView::GetRevision()` exposes the pin. `LoreLinkInfo` reports remote and staged information separately. ECU preserves the selected parent's pin.
3. **Local Layer — pass.** [Lore's design, section 23](https://epicgames.github.io/lore/explanation/system-design/), places the overlay configuration on the workstation. `LoreLayerList` exposes the source repository, paths, revision and matching metadata. ECU flags separate restoration after cloning.

These checks verified the guidance and available interfaces only. No live project was opened, repository cloned or mount created. The automated restoration planner remains Git-only.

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

### Phase 4A — Select a connection and report capabilities

The [connection selector](../scripts/lib/version-control-capabilities.mjs) uses the existing confirmed provider mappings and supplied evidence. See [how to select a connection](../skills/unreal-standards/references/git-workflow.md#select-a-connection-and-report-capabilities). Either Git or Lore can cover an entire project. An external agent can use verified Unreal MCP tools or a separately authorized native client. There is no automatic fallback.

The [three selection checks](../tests/version-control-capabilities.test.mjs) use disposable UE 5.9 project files and supplied observations on Windows. All three initially failed because the helper rejected `--capabilities`.

1. **Connected editor — pass.** Matching instance, engine, active provider, connection flags and tool modes selected the expected capabilities for Git, Lore, Perforce, SVN and Plastic SCM. The same Lore mapping covered C++ and an asset.
2. **External agent — pass.** Independent native evidence selected Git, Git LFS, Lore and Plastic SCM capabilities with an empty executable search path. The default request still returned only provider selection.
3. **Unavailable or restricted — pass.** Missing, stale, disconnected, restricted and mismatched observations selected no route. The project files stayed unchanged.

These checks establish selection behavior only. No editor, provider server or native client was contacted.

### Phase 4B — Preview and approval (complete)

The [review helper](../scripts/lib/version-control-preview.mjs) compares the exact [displayed preview and user decision](../skills/unreal-standards/references/git-workflow.md#preview-and-approval) with newer supplied observations. A match reports approval for review purposes only. Neither review mode invokes a provider.

The [three review checks](../tests/version-control-preview.test.mjs) initially failed because the CLI rejected `--preview`. All three passed with disposable UE 5.9 project files and simulated evidence on Windows.

1. **Cancel — pass.** The preview showed one requested asset. Cancellation required no further observation. File contents, staged work and pending records stayed unchanged.
2. **Exact approval — pass.** Only the reviewed operation and named files matched for the editor and external client cases. Substituting an operation, dropping a file or changing the displayed effect failed.
3. **Changed state — pass.** New ownership, revision, unsaved package changes, expanded or unknown scope, stale evidence and restricted access prevented approval.

The helper trusts the caller to obtain the user's actual decision and independent observations. These checks did not exercise live connections, provider writes or a native dialog.

### Phase 4C — Checkout, locking and adding files

#### SVN pilot (complete)

The first provider is [native SVN](../scripts/lib/version-control-svn.mjs). Unreal implements SVN checkout by taking a file lock. The [interactive session](../scripts/lib/version-control-apply.mjs) binds one decision to the exact preview and checks supplied evidence and actual SVN state again before acting. Only [explicit Apply](../skills/unreal-standards/references/git-workflow.md#apply-one-local-svn-or-lore-operation) can invoke a provider. Normal use stays read-only.

The [three checks](../tests/version-control-apply.test.mjs) ran on Windows with UE 5.9.0's bundled SVN 1.9.5, disposable local repositories and UE project descriptors. All three first failed because the CLI rejected `--apply`. New files have no server revision, so the adapter verifies the versioned parent separately.

1. **Checkout and locking — pass.** Separate approvals acquired the two requested locks. Working-copy and repository lock tokens agreed. The test independently confirmed both locks through the repository administrator tool and working-copy status.
2. **Refusal — pass.** A competing lock acquired after preview persisted. A newer unsaved editor observation also stopped the pending operation. No lock was forced or retried.
3. **Addition and preservation — pass.** Default use and cancellation left the file untracked. Approval scheduled just the new file. Existing modifications, pending additions and file contents were preserved.

The checks used placeholder asset files, scripted decisions and supplied editor observations. They exercised real local SVN operations without starting Unreal Editor. Remote SVN, Unreal MCP writes and writes through other providers were outside this pilot.

#### Lore pilot (complete locally)

The [three checks](../tests/version-control-lore.test.mjs) ran against [native Lore](../scripts/lib/version-control-lore.mjs) on Windows with CLI 0.15.0+2910 and a disposable local server. The old fixture selected a free TCP port without checking UDP. Windows reported 10013 at QUIC startup. The original port was not recorded, so a UDP reservation is a plausible cause. The fixture now checks both protocols on the same loopback port before starting Lore. QUIC stayed enabled and all three repositories accepted the initial push.

1. **Checkout and locking — pass.** Separate approvals acquired one lock each. Lore confirmed the exact path, owner and branch for each file. The check also queried lock status independently.
2. **Refusal — pass.** A competing lock acquired during review remained with its owner. A newer unsaved package observation prevented the other lock. Neither refusal invoked a write.
3. **Addition and preservation — pass.** Normal use and cancellation preserved the original staging. Approval staged just one new source file. The pending modification and unrelated local edit survived.

The fixture uses placeholder assets, scripted approvals and supplied editor observations. It shuts down its test server after the checks. A user's UE 5.9 project needs its own running server and configured repository. These checks did not exercise editor login, Unreal MCP writes or a shared server.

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

- **Progress** — Phases 1–3 and 5 merged in #257. Phases 4A and 4B are complete locally against `dev` at `21bd72e`. The Phase 4C SVN and Lore pilots each passed their three checks locally.
- **Decisions** — Keep version control read-only by default. An offline error leaves provider locks unknown until a fresh read confirms them.
- **Reusable plugins** — Phases 1–3 covering nested ownership, plugin purpose, asset ownership, ignore rules and submission boundaries are complete locally. Phase 4 read-only Git restoration planning is complete. Phase 5 Lore dependency guidance passed all three read-only checks locally. Stop here. Other write routes and release preparation remain on hold.
