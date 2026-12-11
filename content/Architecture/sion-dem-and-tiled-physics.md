---
title: 0.5 m swisstopo DEM, Unified Compute Terrain & Tiled Box3D Physics
description: Streaming a 6145x6145 Swiss Alpine elevation grid across shared 192 m tiles for compute height baking, 116.8 km of curbed Swiss streets, 3,992 hillside tracks, lazy Box3D physics, and persistent match-to-match scars.
---

The initial Sion prototype sampled `swissALTI3D` (swisstopo's Swiss elevation dataset) at `3 m` (`1025 × 1025`) and rebuilt the terrain heightfield monolithically inside `Ymir.Box3D`, GameCult's custom native rigid-body physics library. Three-meter spacing blurred road embankments, terraced vineyard walls, and canal banks, while stepping up to `0.5 m` (`6145 × 6145` samples) meant a full-map float heightfield consumed `~144 MiB` per copy (`~288 MiB` across rebuild buffers). Rebuilding that whole mesh whenever an artillery shell dug a crater stalled the `60 Hz` physics loop.

Both the `3,072 m × 3,072 m` Sion valley and the `1,536 m × 1,536 m` Desert arena now share one `192 m` tile lattice (`16 × 16` tiles on Sion, `8 × 8` on Desert) across simulation, GPU compute baking, physics collision, and network replication.

![Sion 0.5 m swisstopo terrain with crater deformation around Sion building blocks](../media/sion-05m-dem.webp)

## `0.5 m` swisstopo DEM Ingestion

Offline tool `tools/maps/sion/bake_sion.py` mosaics 16 `swissALTI3D` `0.5 m` tiles (`EPSG:2056`) centered on Valère and Tourbillon (`E 2594150, N 1120050`, base elevation `483.41 m` ASL), covering `310.841 m` of local vertical relief (`-5.885 m` to `+304.957 m` relative to the `483.41 m` datum):

$$y_{\text{world}} = y_{\min} + s \cdot h_{\text{u16}}, \qquad s = 0.00474314\text{ m/step}$$

`heightmap_05m.u16z` encodes the `6145 × 6145` grid using zig-zag delta encoding and zlib (`rdhm_v2_u16_zigzag_zlib`), packing `37.76M` elevation samples into `30.45 MiB` (`31,924,416` bytes) with **`4.74 mm`** vertical quantization precision. At load time, `SionMapLoader` decodes one immutable `ushort[]` base array shared across matches so `TerrainField` allocates zero full-map float copies; only tiles modified by runtime brushes allocate sparse `385 × 385` float height patches. `TerrainField` tracks two independent version counters per tile (`StructuralTileVersions[tx, tz]` for elevation edits and `VisualTileVersions[tx, tz]` for albedo, scorch, and tire-track updates), allowing physics, GPU baking, and network sync to track their own last-synced tile versions without clearing shared dirty state.

## Unified Compute Terrain (`terrain_tile_bake.glsl`)

```mermaid
flowchart LR
  DEM["Sion 6145x6145 Half-Float DEM + Albedo/Mask PNGs (Read-Only)"] --> SH["terrain_surface.gdshader"]
  BR["TerrainField Dynamic Brushes (Crater / Scorch / Track / Rubble)"] --> CS["terrain_tile_bake.glsl (8x8 Compute)"]
  CS --> LRU["96-Slot LRU Pool (388x388 RGBA16F + RGBA8, 2-texel gutter)"]
  LRU --> SH
  FB["1x1 Neutral Fallback (Unscarred Tiles)"] --> SH
  LOD["3 Shared PlaneMesh LODs (192 / 48 / 12 subdivs)"] --> SH
```

`TerrainRenderer` uploads the base elevation map once into a read-only single-channel half-float (`Rh`) `Texture2Drd` alongside `terrain_surface.png` (`4096 × 4096`) and `terrain_surface_mask.png` (`2048 × 2048`). Any tile scarred by craters, tracks, scorches, or rubble claims a slot from a `96`-entry LRU `Texture2Drd` pool baked by `terrain_tile_bake.glsl`:

- **Seam-free gutters:** Each `192 m` tile spans `384` intervals at `0.5 m` spacing (`385 × 385` shared-edge physics vertices). On the GPU, `terrain_tile_bake.glsl` writes a `388 × 388` texture (`RGBA16F` height, roughness, and scorch deltas plus `RGBA8` albedo deltas) whose inner `384 × 384` texel-center span aligns to those `0.5 m` grid intervals while adding a 2-texel overlap border (`gutter`) on every side so bilinear filtering in `terrain_surface.gdshader` stays seamless across tile edges.
- **Fixed per-frame budget:** At most `4` dirty tiles bake per sync (`0.37 ms/frame` on GTX 1070). Unscarred tiles bind shared `1 × 1` neutral textures at zero extra VRAM cost, and visible tiles draw from three shared `PlaneMesh` LODs (`192`, `48`, and `12` subdivisions) with vertex edge morphing in `terrain_surface.gdshader`.

## Lazy `Box3DPhysicsTileSync` & Persistent `CultCache` Scars

In `RustToDust.Ymir`, `Box3DPhysicsTileSync` maps each `192 m` lattice cell to an independent `Ymir.Box3D` `StaticHeightField` body (`stableId 10_000..10_255` for terrain tiles; `11_000+` for destructible building tiles and `12_000+` for tree-trunk tiles) extracted from `385 × 385` float heights on demand:

- **Demand paging:** Server `ArenaSession` mounts a `3 × 3` tile neighborhood (`halfTileRadius: 1`) around active contenders, single tiles (`0`) around stationary actors and descending orbital pods, and DDA-traversed tiles along weapon rays via `EnsureTilesAlongRay` before `CastRayClosest`.
- **Throttled crater rebuilds:** Dirty heightfields queue into `FlushDirtyHeightfields(maxTilesPerTick: 4)` so simultaneous barrage impacts rebuild at most four `192 m` patches per `60 Hz` step.
- **Match-to-match scar persistence:** `ArenaScarLedger` records up to `4,096` terrain scars (`0.75 m` spatial coalescing for overlapping craters and scorches) into `CultCache`, GameCult's persistent MessagePack cache, keyed by `AssetFingerprint` so cached scars invalidate automatically when map or terrain builds change. On multiplayer join or match reset, `ServerMatchHost` transmits the full ledger compressed with ZLib inside `InitialMatchStateDto.PersistentScars`, then streams live `TerrainStampEvent` updates whenever a peer moves within a `576 m` circular radius around a stamp.

## Curbed Swiss Streets (`RSTR`) & Dirt Tracks (`RDTK`)

Two packed road layers drape directly onto the `0.5 m` Sion elevation grid and shared `192 m` tile lattice:

- **Curbed urban streets (`RSTR`, `116.8 km`):** `StreetRenderer` streams built curbed, stepped urban street meshes (`streets_sion.rstr`, `urban_street.gdshader`) that sample `TerrainRenderer`'s per-tile `delta_height_tex` and `delta_albedo_tex` in vertex and fragment stages, preserving Swiss yellow crosswalks, PostAuto zigzags, and blue parking bays while sinking directly into fresh artillery craters. On the simulation side, `Box3DPhysicsTileSync` (`stableId 13_000+`) subdivides street collision triangles around nearby scars (`SubdivideStreetTrisNearScars`) and displaces vertices by `TerrainField` height deltas so vehicles feel crater lips on paved avenues.
- **Hillside dirt tracks (`RDTK`, `3,992` segments):** Unpaved vineyard and alpine service tracks compile into `TerrainBrushKind.GradedTrack` brushes inside `TerrainField` and `terrain_tile_bake.glsl`, sampling the `0.5 m` base DEM along each segment centerline and carving compacted track beds with raised outer berms across steep valley slopes.

## Matte Blast Craters & POM Combat Decals

`terrain_tile_bake.glsl` writes elevated roughness (`0.88+`) and scorch masks into `delta_height_tex`, while `terrain_surface.gdshader` (`0.94` roughness) and `urban_street.gdshader` (`0.96` roughness, metallic zeroed) keep crater bowls and scorch rims matte under alpine sun. Alongside baked terrain scars, `PomDecalPool` renders up to `256` live Parallax Occlusion Mapping (POM) combat decals in one `MultiMeshInstance3D` draw call (`decal_pom.gdshader`), gating glowing molten crater rims strictly onto metallic armor hits (`metallic > 0.35`) while keeping terrain and masonry impacts matte.
