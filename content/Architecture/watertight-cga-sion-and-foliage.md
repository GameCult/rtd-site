---
title: Watertight CGA Destructible Sion City & Swisstopo Foliage
description: 3,168 watertight RCGA v1 destructible Sion buildings (29,011 structural zones), landmarks, Pont de Chandoline, Clavau walls, 12,362 civic props, Valais wall stratigraphy, 4-sided procedural windows, and 6,500 swisstopo LiDAR trees.
---

Sion packs `3,168` destructible multi-zone buildings (`29,011` structural zones) alongside `12,362` civic props and `6,500` swisstopo-mapped trees on the shared `16 × 16` (`192 m`) arena lattice. Blast damage peels exterior masonry layers, breaches wall bays, cascades unsupported upper floors, persists across matches, and holds **`61.1 FPS`** steady-state combat at `1080p` on a GTX 1070.

![Breached Sion Old Town building showing stripped crépi plaster revealing moellons cobbles, cracked window panes, and exposed 3D floor slabs and columns](../media/sion-valais-stratigraphy.webp)

## Watertight `RCGA v1` Destructible Sion Buildings & Landmarks

Raw `swissBUILDINGS3D 3.0` data ships in cadastral geometry tiers (`LOD1` block extrusions and `LOD2` roofed architectural solids) whose raw exports contain open bottom faces, intersecting gable caps, and coplanar party walls that fail closed-volume fracture and produce thin collision slivers. Offline baker `cga_builder.py` applies a Computer Generated Architecture (CGA) shape grammar to extrude and partition every footprint into closed 2-manifold zone solids (`RCGA v1`), packing all `3,168` buildings (`29,011` structural zones) aligned to the `192 m` terrain and physics lattice:

```mermaid
flowchart LR
  SB["swissBUILDINGS3D 3.0 Footprints"] --> CGA["cga_builder.py (Watertight RCGA v1, <= 64 zones/building)"]
  CGA --> CAT["SionCityCatalog (16x16 192 m Lattice)"]
  CAT --> REND["WorldCityRenderer + MeshSurfaceUpdateIndexRegion"]
  CAT --> DEST["SionCityDestructionState (uint64 CollapsedMask + SupportMask DAG)"]
  DEST -->|"BuildingFractureEvent"| SCAR["CultCache ArenaScarLedger + TerrainBrushKind.Rubble"]
  DEST --> PHYS["Box3DPhysicsTileSync (Building Tiles 11_000+)"]
```

Each building subdivides into at most `64` structural zones (ground wall bays, upper floor bays, interior slabs, columns, and roof sections) tracked via `uint64` `CollapsedMask` and `DamagedMask` bitfields (`29,011` zones city-wide). Every zone $z$ stores a static 64-bit `SupportMask[z]` naming the load-bearing zones beneath it. When shell or rocket fire breaks a wall bay, `SionCityDestructionState` collapses any dependent zone satisfying $(\text{SupportMask}[z]\ \&\ \sim\text{CollapsedMask}) = 0$, cascading unsupported upper bays and roofs while leaving intact interior slabs and columns standing.

Each collapse emits `BuildingFractureEvent` to peers within the `576 m` network relevance radius, spawns `DebrisSystem` masonry, updates `Box3DPhysicsTileSync` (`stableId 11_000+`), and stamps `TerrainBrushKind.Rubble` onto `TerrainField`. Destruction scars persist between matches inside `CultCache` (GameCult's persistent MessagePack cache) via `ArenaScarLedger` (the shared match-to-match scar log) and clear cleanly when buildings reset or repair.

![Breached multi-zone Sion building with collapsed upper wall bays exposing interior floor slabs and columns](../media/sion-city-breach.webp)

## Stationary GPU Buffers & Lock-Free RCGA Raycasts

Rebuilding vertex buffers whenever a shell breaches a block would stall the render thread during heavy bombardments. `WorldCityRenderer` uploads each tile's building vertex buffers once and keeps them stationary in VRAM. When zones collapse or repair, it patches only the active triangle index spans in place via `RenderingServer.MeshSurfaceUpdateIndexRegion`, completing updates in **`0.006–0.017 ms`** with **zero Vulkan validation errors**. Because geometry stays pre-partitioned in those stationary buffers, buildings fracture along pre-baked bay and floor boundaries (`<= 64` zones per building) aligned to structural seams.

On the simulation side, line-of-sight and ordnance checks run lock-free managed raycasts directly against the packed `RCGA v1` zone hulls, skipping collapsed zone bits without waiting on main-thread physics locks.

## Landmarks, Valais Wall Stratigraphy & Civic Props (`props_sion.rdpr`)

- **Sion landmarks, Pont de Chandoline, and Clavau walls:** Dedicated architectural solids inside the `3,168`-building `RCGA v1` catalog cover Tourbillon, Valère, Cathédrale, Stade de Tourbillon, Gare SBB, the walkable and destructible `Pont de Chandoline` with open Rhône underpasses, and terraced Clavau dry-stone vineyard walls (`CgaMicroZone.Clavau`).
- **Valais wall stratigraphy and 4-sided procedural windows:** Intact tiles render through `sion_building_intact.gdshader` to omit damage texture sampling overhead, while damaged tiles switch in `WorldCityRenderer` to `sion_building.gdshader` reading a `64 × 64` `Rg8` `damage_tex` (`R` = continuous zone damage, `G` = Valais stratigraphy class `0..3`). Progressive hits peel Swiss *crépi* plaster down to *moellons* cobbles (`0`), *Backstein* red clay brick (`1`), concrete with exposed rebar (`2`), and spalled gneiss (`3`) in front of real 3D floor slabs and columns, with identical intact-state appearance (`dmg == 0`) and 4-sided procedural window frames across both shaders.
- **Civic props (`12,362` in `props_sion.rdpr`):** `WorldPropRenderer` places `12,362` street-level props across the valley, including PostAuto shelters, Clavau vine trellises, La Poste mailboxes, street lanterns, and 13-star Valais / 2-star Sion flags animated by `rtd_flow_field`.

## Swisstopo Sion Trees (`cosmo_tree_gen` + `rtd_flow_field`)

![Swisstopo-mapped Sion trees bending near combat smoke plumes, bipedal mechs, and a Jackal buggy](../media/sion-trees-flow-field.webp)

The Sion valley floor and hillside stands contain `6,500` individual trees placed from swisstopo LiDAR Vegetation Height Model (VHM) crowns, `TLM_EINZELBAUM` single-tree points, and `arbres_remarquables` heritage tree records, with the Place de la Planta giant sequoia anchored to `0.000 m` horizontal error. Because the central Valais sits in a dry inner-alpine rain shadow, species assignment excludes wild beech (*Fagus sylvatica*) and distributes `17` procedural `cosmo_tree_gen` archetypes across valley-floor oaks, pines, birches, chestnuts, orchard rows, and upper-slope spruces and larches. Sharing `17` pre-baked mesh archetypes keeps GPU instancing compact across all `6,500` stems without per-tree crown variation.

At runtime, `FoliageRenderer` binds `tree_leaves.gdshader` and `tree_bark.gdshader` to `rtd_flow_field` (the shared 3D GPU velocity volume stepped every frame by `flow_field_step.glsl`), bending trunks and foliage in valley wind and nearby `ShockShell` blast impulses. Each stem carries a tapered `Box3D` trunk collider (`Box3DPhysicsTileSync` `stableId 12_000+`) that chars or snaps under caliber-gated blast thresholds and gives way beneath heavy walkers (`>= 3,200 kg`), recording felled trees across matches in `ArenaScarLedger`.

For the one-story `43,500`-zone facade rebake, continuous global road aprons, `21` Late-Summer Valais tree archetypes, and polygon-contained hillside DEM grounding, see [Sion 3 km × 3 km Three-Track City Pipeline](sion-three-track-city-pipeline.md).
