---
title: Watertight CGA Destructible Sion City & Swisstopo Foliage
description: 2,319 watertight RCGA v1 destructible Sion buildings (25,567 zones, 12.31 MiB) with in-place index patching and 6,500 swisstopo LiDAR Sion trees driven by rtd_flow_field blast wind.
---

Sion packs `2,319` destructible multi-zone buildings (`25,567` structural zones and `5,780` LOD2 solids in `12.31 MiB`, down from `27.03 MiB` of static RCOL/LOD1 tiles) alongside `6,500` swisstopo-mapped trees on the shared `16 × 16` (`192 m`) arena lattice. Blast damage breaches wall bays, cascades unsupported upper floors, persists across matches in `CultCache`, and leaves Sion combat running at **`61.14 SteadyFPS`** on a GTX 1070 at `1080p`.

![Breached multi-zone Sion building with collapsed upper wall bays exposing interior floor slabs and columns](../media/sion-city-breach.webp)

## Watertight `RCGA v1` Destructible Sion Buildings

Raw `swissBUILDINGS3D 3.0` footprints contain open bottom faces, intersecting gable caps, and coplanar party walls that fail closed-volume fracture and produce thin collision slivers. Offline baker `cga_builder.py` applies a Computer Generated Architecture (CGA) shape grammar to extrude and partition every footprint into closed 2-manifold zone solids (`RCGA v1`), packing all `2,319` buildings and `5,780` LOD2 solids into `12.31 MiB` aligned to the `192 m` terrain and physics lattice:

```mermaid
flowchart LR
  SB["swissBUILDINGS3D 3.0 Footprints"] --> CGA["cga_builder.py (Watertight RCGA v1, <= 64 zones/building)"]
  CGA --> CAT["SionCityCatalog (16x16 192 m Lattice)"]
  CAT --> REND["WorldCityRenderer + MeshSurfaceUpdateIndexRegion"]
  CAT --> DEST["SionCityDestructionState (uint64 CollapsedMask + SupportMask DAG)"]
  DEST -->|"BuildingFractureEvent"| SCAR["CultCache ArenaScarLedger + TerrainBrushKind.Rubble"]
  DEST --> PHYS["Box3DPhysicsTileSync (Building Tiles 11_000+)"]
```

Each building subdivides into at most `64` structural zones—ground wall bays, upper floor bays, interior slabs, columns, and roof sections—tracked via `uint64` `CollapsedMask` and `DamagedMask` bitfields (`25,567` zones city-wide). Every zone $z$ stores a static 64-bit `SupportMask[z]` naming the load-bearing zones beneath it. When shell or rocket fire breaks a wall bay, `SionCityDestructionState` collapses any dependent zone satisfying $(\text{SupportMask}[z]\ \&\ \sim\text{CollapsedMask}) = 0$, cascading unsupported upper bays and roofs while leaving intact interior slabs and columns standing.

Each collapse emits `BuildingFractureEvent` within the `576 m` geometry bubble, spawns `DebrisSystem` masonry, updates `Box3DPhysicsTileSync` (`stableId 11_000+`), and stamps `TerrainBrushKind.Rubble` onto `TerrainField`. Destruction scars persist between matches inside `CultCache` and clear cleanly when buildings reset or repair.

## Stationary GPU Buffers & Lock-Free RCGA Raycasts

Rebuilding vertex buffers whenever a shell breaches a block would stall the render thread during heavy bombardments. `WorldCityRenderer` uploads each tile's building vertex buffers once and keeps them stationary in VRAM. When zones collapse or repair, it patches only the active triangle index spans in place via `RenderingServer.MeshSurfaceUpdateIndexRegion`, completing updates in **`0.006–0.017 ms`** with **`0` Vulkan `--gpu-validation` errors**. That choice trades dynamic vertex-level mesh bending on intact walls for constant-memory GPU updates at bay-and-floor granularity (`<= 64` zones per building).

On the simulation side, line-of-sight and ordnance checks run lock-free managed raycasts directly against the packed `RCGA v1` zone hulls, skipping collapsed zone bits without waiting on main-thread physics locks. Combined with static-tile retirement (cutting `6.5 MB` off the Win64 release zip), full Sion city combat holds **`61.14 SteadyFPS`** on a GTX 1070 at `1080p`.

## Swisstopo Sion Trees (`cosmo_tree_gen` + `rtd_flow_field`)

![Swisstopo-mapped Sion trees bending near combat smoke plumes, bipedal mechs, and a Jackal buggy](../media/sion-trees-flow-field.webp)

The Sion valley floor and hillside stands contain `6,500` individual trees placed from swisstopo LiDAR Vegetation Height Model (VHM) crowns, `TLM_EINZELBAUM` single-tree points, and `arbres_remarquables` heritage tree records, with the Place de la Planta giant sequoia anchored to `0.000 m` horizontal error. Because the central Valais sits in a dry inner-alpine rain shadow, species assignment excludes wild beech (*Fagus sylvatica*) and distributes `17` procedural `cosmo_tree_gen` archetypes across valley-floor oaks, pines, birches, chestnuts, orchard rows, and upper-slope spruces and larches. Pre-baking `17` shared archetypes keeps GPU instancing compact across all `6,500` stems while trading away per-tree crown uniqueness.

At runtime, `FoliageRenderer` binds `tree_leaves.gdshader` and `tree_bark.gdshader` to the shared `rtd_flow_field` `Texture3Drd` stepped every frame by `flow_field_step.glsl`, bending trunks and foliage in valley wind and nearby `ShockShell` blast impulses. Each stem carries a tapered `Box3D` trunk collider (`Box3DPhysicsTileSync` `stableId 12_000+`) that chars or snaps under caliber-gated blast thresholds and gives way beneath heavy walkers (`>= 3,200 kg`), recording felled trees across matches in `ArenaScarLedger`.
