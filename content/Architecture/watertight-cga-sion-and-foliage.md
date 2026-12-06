---
title: Watertight CGA Destructible Sion City & Real Species Foliage (Planned / In Build)
description: Upcoming pipeline turning swissBUILDINGS3D 3.0 footprints into <= 64-zone closed 2-manifold RCGA v1 destructible buildings and swisstopo Valais tree species driven by rtd_flow_field wind.
---

> [!NOTE] Planned / In Build
> In the current build, Sion buildings render via `SionMapRenderer` from `36` static `512 m` tiles (`6 × 6` grid, `2,319` buildings) using `lod1/lod2_*.glb` meshes and legacy static triangle collision chunks (`RCOL v1`), and no runtime tree field is active yet. The `RCGA v1` destructible city and `cosmo_tree_gen` foliage pipelines described below are the active next stages.

Two visual and structural gaps remain in the Sion arena: its `2,319` `swissBUILDINGS3D 3.0` structures are indestructible open shells on a legacy `6 × 6` tile grid, and the alpine hillsides lack the orchards, pines, and vineyards that cover the real Rhône valley floor.

## Watertight `RCGA v1` Destructible Sion Buildings

Raw `swissBUILDINGS3D 3.0` exports carry open bottom faces, intersecting gable caps, and coplanar party walls that fail closed-volume fracture and produce thin collision slivers. The offline `cga_builder.py` baker uses a Computer Generated Architecture (CGA) shape grammar to extrude and partition those footprints into closed 2-manifold building packs (`RCGA v1`) aligned to the same `16 × 16` (`192 m`) lattice used by terrain and physics:

```mermaid
flowchart LR
  SB["swissBUILDINGS3D 3.0 Footprints"] --> CGA["cga_builder.py (Watertight RCGA v1, <= 64 zones/building)"]
  CGA --> CAT["SionCityCatalog (16x16 192 m Lattice)"]
  CAT --> REND["WorldCityRenderer + sion_building.gdshader"]
  CAT --> DEST["SionCityDestructionState (uint64 CollapsedMask + SupportMask DAG)"]
  DEST -->|"BuildingFractureEvent"| SCAR["ArenaScarLedger + TerrainBrushKind.Rubble"]
  DEST --> PHYS["Box3DPhysicsTileSync (Building Tiles 11_000+)"]
```

Each building subdivides into `<= 64` structural zones—floors, bays, and roof sections—tracked via a 64-bit `CollapsedMask` and `DamagedMask`. Every zone $z$ stores a static 64-bit `SupportMask[z]` listing its load-bearing neighbors below; when incoming fire collapses a support zone, any dependent zone satisfying $(\text{SupportMask}[z]\ \&\ \sim\text{CollapsedMask}) = 0$ cascades into collapse, emitting `BuildingFractureEvent`, spawning `DebrisSystem` masonry, and stamping `TerrainBrushKind.Rubble` onto `TerrainField`. Retiring `SionMapRenderer` and `RCOL v1` aligns building physics tiles (`stableId 11_000+`) and fracture event replication inside the `576 m` radius geometry bubble.

## Real-Species Valais Foliage (`cosmo_tree_gen` + `rtd_flow_field`)

The central Valais valley around Sion sits in a dry inner-alpine rain shadow. Placing generic temperate broadleaf mixes puts wild beech (*Fagus sylvatica*) onto slopes where it does not grow naturally, so the planned `bake_sion_trees.py` pipeline invokes `cosmo_tree_gen` (an MIT-licensed procedural tree generator) against swisstopo vegetation masks to populate `trees_sion.bin` with species native to the Sion basin:

- **Valley floor & warm south slopes:** Pubescent oak, Scots pine, silver birch, sweet chestnut, and cultivated orchard rows along vineyard terraces.
- **Higher alpine flanks:** European larch and Norway spruce climbing the upper valley walls.

On the valley floor and lower slopes, wild beech is excluded altogether.

## Flow-Field Wind & Destructible Trunks

At runtime, `FoliageRenderer` binds `tree_leaves.gdshader` and `tree_bark.gdshader` to the global `rtd_flow_field` `Texture3Drd` already stepped every frame by `flow_field_step.glsl`. Nearby shell detonations and expanding `ShockShell` blast waves push canopies outward in real time using the same 3D velocity volume that advects smoke plumes and sparks. Felled trunks update `SionTreeDestructionState`, emit `TreeStateEvent`, add or remove trunk physics tiles (`Box3DPhysicsTileSync` `stableId 12_000+`), and persist across matches inside `ArenaScarLedger`.
