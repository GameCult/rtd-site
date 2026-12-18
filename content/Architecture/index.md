---
title: Architecture
description: Engineering teardowns for Rust to Dust subsystems.
---

Nine engineering teardowns covering *Rust to Dust* (`v0.6.0`, `11578d2`, protocol v5). The stack pairs upstream `Godot 4.7.2` (Forward+ Vulkan) and `HarfBuzz 15.2.0` (`hb-gpu` GPU-shaded glyph rendering) with GameCult's own libraries: `Ymir.Box3D` rigid-body physics, `CultNet` UDP networking, and `Thing` custom native menus.

## Subsystems

1. **[Sion 3 km × 3 km City Pipeline](sion-three-track-city-pipeline.md)**: Packages a playable Swiss Alpine city into `104.7 MiB`, covering hillside building grounding, continuous street aprons, valley-calibrated foliage, and analytic frustum culling.
2. **[ArenaBench AI League & BR Loot Economy](arenabench-ai-league-and-br-economy.md)**: Evolves a `9`-slot autonomous bot roster across Solo and Trios matches and paces escalating battle-royale loot waves with field repairs.
3. **[Single-Draw-Call HarfBuzz `hb-gpu` Vulkan HUD](hbgpu-vulkan-hud.md)**: Renders every combat glyph, radar ring, target paperdoll, and weapon matrix in one Vulkan draw call (`0.20–0.22 ms` at `1080p` on a GTX 1070, `0 B/frame` steady-state managed allocations).
4. **[0.5 m swisstopo DEM, Unified Compute Terrain & Tiled `Ymir.Box3D` Physics](sion-dem-and-tiled-physics.md)**: Streams a `6145×6145` elevation grid across shared `192 m` tiles for GPU crater baking (`0.37 ms/frame`), demand-paged rigid-body physics, and persistent match-to-match scars.
5. **[Zero-Ambient SDFGI Lighting & Gradient-Offset Volumetric Plumes](sdfgi-lighting-and-volumetrics.md)**: Pairs half-resolution indirect lighting and AgX tonemapping (`62 FPS`, `p95 = 13.28 ms` at `1080p` on a GTX 1070) with a 5-pass compute pipeline for volumetric plumes and smoke shadows (`0.016 ms`).
6. **[Thermal Grid Chassis, Ballistics & Netcode (`CultNet` + `Ymir.Box3D`)](thermal-grid-ballistics-netcode.md)**: Simulates conductive 2D chassis heat grids, localized armor stripping, and multi-stage ordnance under a `1,152 B` UDP snapshot cap with client-side prediction.
7. **[Upright Mech Walkers (`Ymir.Box3D`)](upright-mech-walkers.md)**: Drives all `7` bipedal and quadruped walkers from one shared geometry specification on upright physics capsules with 3D foot reach.
8. **[Watertight Shape-Grammar Sion City & swisstopo Foliage](watertight-cga-sion-and-foliage.md)**: Fractures pre-partitioned shape-grammar (CGA) Sion buildings in place via a `uint64` support-mask graph and stationary VRAM index patching (`0.006–0.017 ms` per breach), alongside blast-reactive swisstopo foliage.
9. **[Procedural Erg & Reg Dunes via Simplex Gradient Collision](simplex-gradient-collision-dunes.md)**: Replaces flat-topped ridged simplex noise via two compact single-pass modifications to 2D simplex evaluation: wind-biased analytical crest modulation (erg) and intra-cell vertex ramp collisions (reg), paired with an interactive WebGL prototype.
