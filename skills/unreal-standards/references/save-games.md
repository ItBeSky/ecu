# Local saves and recovery

Use for C++ checkpoints, local preferences and offline progress. Start read-only. Identify the project’s existing save adapter, format, slot names, user identity, target platforms and any sync provider. For diagnosis preserve the original bytes and metadata. Work only on disposable copies. Do not reset a slot or trigger autosave on a failed load.

## Choose the owner

| Data | Route |
| --- | --- |
| Local checkpoint or preferences | Use the project's local adapter. Prefer the existing format and slot API. |
| Platform cloud sync | Use `/ecu:add-online-service` for account and provider behavior. Resolve sync conflicts explicitly. |
| Shared progression or grants | Use `/ecu:add-backend-service`. Never treat local data as proof of entitlement. |
| Transient match state | Use `/ecu:add-replicated-feature`. Persist only the agreed result. |

## Load and migrate

1. Define a stable profile and slot identity, schema version, revision and valid ranges. Store stable item and checkpoint IDs. Rebuild runtime objects after validation. Check whether the platform uses the supplied user index. Verify the intended user independently.
2. Separate missing, unavailable, corrupt, wrong-user and unsupported data. A read error does not establish a new player. For a future version preserve the original, report the incompatibility and block automatic writes or silent downgrade.
3. Validate lengths and bounds before decoding variable-size data. Verify integrity where supported. A checksum detects accidental damage and cannot establish authority. Decode into temporary state. Reject invalid IDs, impossible counts and unrecognized versions before applying anything.
4. Migrate supported versions in plain C++ one step at a time. For example, convert a single item ID to a one-entry inventory and supply an explicit default for a missing preference. Preserve checkpoint and user identity. Check [saved data versions](engine-practices.md) for custom serialization. A reflected rename may also need a redirect.

## Commit and recover

- Keep a known-good generation until the candidate has been written, read back and validated. Use the platform's documented replacement guarantees or separate generations with a recovery policy. Avoid assuming every platform provides atomic replacement.
- Capture a snapshot and serialize writes per user and slot. Assign a request ID and session generation. On a late completion check owner, session, request and revision before updating active state. After a user switch, disregard stale callbacks and account for any writes already in flight.
- On a failed or interrupted write retain the previous generation. For a damaged latest save, expose recovery from a validated older generation with its revision and possible progress loss. Keep the damaged copy. Confirm destructive recovery separately.

## Evidence

Test a current round trip, an old fixture, a future version, truncation, failed writes, overlapping requests and a user switch with a late callback. Verify original bytes and unaffected slots. Compare checkpoint, inventory IDs and settings after a fresh process loads the save. Report memory serialization, local disk, packaged startup and cloud sync separately. Use `/ecu:test` for automation and `/ecu:package-game` only for an explicit game packaging request.

## Progression, inventory and persistence (ECU)

Select only the requested case. For design or evidence review use supplied records only. Mark missing outcomes unverified and stop at the first missing record. These examples do not authorize a run, recovery or write. Preserve original saves. For authorized tests use disposable profiles isolated from real accounts and cloud sync.

Record the source and target builds, player, slot, schema and revision. Compare expected and observed state before any further input or autosave. For shared progress use the authoritative service record. A local save cannot prove entitlement.

- **Save migration.** Start with a supported old save that has a quest in progress. Check the quest ID and objective count after migration. Finish the quest, save and reload in a fresh process. Check the completion flag and the reward independently. A one-time payout must occur once across all loads.
- **Interrupted trip.** Compare uninterrupted travel with a suspension just before payment and another after the debit while the destination loads. Record the last completed step. On resume, reconcile location and balance against the same trip. If payment is unknown, resolve it from a receipt or authoritative readback before considering a safe retry. Check for a second charge or a fare retained without travel or refund.
- **Early pickup.** Compare obtaining the item before accepting the quest with obtaining it afterward. Check the objective counter on acceptance, immediate turn-in, item consumption and reward count. If existing items qualify, no second pickup should be needed. If the project requires a new pickup, check that a valid route remains. Leave an unspecified credit rule unresolved.
- **Multiple levels.** Compare a single grant with incremental grants of the same total experience from the same start. List eligible thresholds in order and compare reward IDs, quantities and unlocks for missing or duplicate awards. Matching final levels alone can hide a skipped reward.
- **Crafting.** Record ingredients, output quantities and free capacity. Compare success with missing inputs, a full destination and cancellation. For an atomic recipe, rejection before commit leaves both sides unchanged. After commit reconcile the existing craft before any retry or rollback. Check that a refund cannot leave both the ingredients and the crafted item.
- **Transfer.** Reconcile source and destination quantities across a split or merge. Track each unique instance ID in exactly one location. Across retries with the same operation ID and payload, a successful transfer must take effect once in total. Reject a changed payload under that ID and evaluate a distinct transfer independently.
- **Level cap.** Check values just below, at and above each boundary. Distinguish a soft change in growth rate from a hard limit. Use the project's curve, rounding and excess experience policy. Compare the scaled value and eligible rewards after reload. Check that overflow cannot wrap the level or repeat a capped reward.

Each row is an independent example. The last column repeats the load or resumes the same operation without a new grant or purchase. Flags use 0 for false and 1 for true.

| Case | Values in order and example rule | Start | After success | After reload or retry |
| --- | --- | --- | --- | --- |
| Save migration | Completed flag, coins (+5) | 0, 10 | 1, 15 | 1, 15 |
| Interrupted trip | Arrival flag, coins (fare 3) | 0, 10 | 1, 7 | 1, 7 |
| Early pickup | Relics, completions, rewards (consume one existing relic) | 1, 0, 0 | 0, 1, 1 | 0, 1, 1 |
| Multiple levels | Level, rewards (one per level gained through level 4) | 1, 0 | 4, 3 | 4, 3 |
| Crafting | Ore, bars (two ore per bar) | 4, 0 | 2, 1 | 2, 1 |
| Transfer | Bag, chest (move two from bag to chest) | 5, 1 | 3, 3 | 3, 3 |
| Level cap | Level, rewards (+2 levels capped at 10, one reward per level gained) | 9, 0 | 10, 1 | 10, 1 |
