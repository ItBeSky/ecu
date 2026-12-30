# Level settings in UE 5.9

Evaluate each supported component in the requested loaded scope. `match` describes a setting worth reviewing. `clear` means the filter did not match. Missing evidence stays `unknown`. Use `n/a` for settings that cannot apply. A category with no targets has no observations.

## Static mesh actors

| ID | Match |
|---|---|
| SM01 | Exactly one built LOD |
| SM02 | One built LOD with asset Nanite disabled |
| SM03 | Lighting channels differ from channel 0 alone |
| SM04 | Movable component. Retain the actual mobility value for filtering |
| SM05 | Nanite enabled on the asset. Show built data and component disallow separately |
| SM06 | Simulate physics enabled |
| SM07 | Render custom depth enabled |
| SM08 | Lightmap resolution override enabled. Include its value |
| SM09 | Cast shadow as two-sided enabled |
| SM10 | Same effective material path in multiple slots. Include slot indices |
| SM11 | Instance vertex colors present |
| SM12 | Mesh reference explicitly null |
| SM13 | Effective material explicitly null on an existing slot |
| SM14 | At least one assigned component material override |
| SM15 | Actor scale differs from 1 on any axis by more than 0.0001 |
| SM16 | Known collision mode other than NoCollision |
| SM17 | Cast shadow enabled |
| SM18 | Actor or component hidden in game |
| SM19 | Receives decals |
| SM20 | Can affect navigation |

Use actor scale and the owning static mesh component. A null override inherits its slot's base material. Compare full paths by slot index. Instance paint is separate from mesh vertex colors. Skip mesh-dependent filters on a confirmed null mesh.

## Lights

| ID | Match | Applicable lights |
|---|---|---|
| L01 | Maximum draw distance is zero or negative | Local |
| L02 | Lighting channels differ from channel 0 alone | Local and directional |
| L03 | Cast Shadows matches `castShadows` (default true) | All |
| L04 | Mobility matches `mobility` (Static, Stationary or Movable, default Movable) | All |
| L05 | Light function material assigned | Local and directional |
| L06 | IES profile assigned | Local |
| L07 | Affects World is false | All |
| L08 | Component visibility is false | All |

Local lights are point, spot and rect lights. The directional component inherits distance and profile fields but skips both filters. Query sky lights separately. Set `lightFilters` to select another mobility or shadow mode.

## Placed static mesh foliage

| ID | Default match |
|---|---|
| F01 | Exactly one built LOD |
| F02 | Maximum cull distance equals zero |
| F03 | Lighting channels differ from channel 0 alone |
| F04 | Movable mobility |
| F05 | Cast shadow enabled |
| F06 | Asset Nanite enabled. Keep built data and component disallow separate |
| F07 | Two-sided shadows enabled |
| F08 | Same effective material path in multiple slots |
| F09 | Lightmap resolution override enabled. Include the resolution |
| F10 | Mesh reference explicitly null |
| F11 | Effective material explicitly null in an existing slot |
| F12 | Known configured collision mode other than NoCollision |

Use the verified type and component together. Report each type's instance count. Never infer type identity from a mesh path. Keep standard and Nanite-specific material assignments separate. A confirmed null mesh excludes F01, F06, F08 and F11. Zero slots exclude F08 and F11.

In `foliageFilters`, use `mobility` for Static, Stationary or Movable. Set `castShadow`, `nanite`, `twoSided` or `collision` to false for disabled settings. Collision modes describe configuration only.

## Read-only Preview

Preview uses the same 40 checks, filters and observations. Each matching actor and component retains its own row, even when the report groups identical findings. The decision describes a check. Only a matching observation with sufficient evidence can have a proposed value. Clear, unknown and inapplicable readings stay in the original report.

| Decision | Checks | Meaning |
|---|---|---|
| Candidate (5) | SM09, SM17, SM19, L01, L03 | A possible change for review. The report cannot edit. Only SM19, SM09, SM17, L01 and L03 support separately confirmed editor changes. L03 requires a visible, contributing native movable point light with shadows on. A disabled filter match cannot enable them. L01 requires a visible, contributing native movable point light, unlimited distance, the user's exact positive distance and a compatible fade range. SM09 requires verified closed shadow geometry. SM17 requires a decorative movable mesh with no hidden, static or baked shadow dependency. |
| Preview (13) | SM03, SM07, SM08, SM14, L02, L05, L06, L08, F02, F03, F05, F07, F09 | Show a conditional alternative with the relevant [supporting evidence](evidence.md). |
| Report (22) | SM01, SM02, SM04–06, SM10–13, SM15, SM16, SM18, SM20, L04, L07, F01, F04, F06, F08, F10–12 | Explain the risk without proposing a replacement. |

Mesh candidates only illustrate turning off an enabled setting on a movable component with an assigned mesh. SM09 also requires shadow casting. Light candidates require a movable local light that is visible and affects the world. L03 never turns shadows on, even with an inverted filter. Review each suggestion independently. Do not combine alternative shadow changes into a batch.

Foliage alternatives describe the shared type. Only loaded owners in scope are known. Keep the instance count and type path visible and disclose incomplete owner coverage. No suggestion authorizes a type, instance, component or asset edit.
