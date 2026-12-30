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
