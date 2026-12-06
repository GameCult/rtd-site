---
title: Architecture
description: Engineering teardowns and captures for Rust to Dust subsystems.
---

Six subsystem teardowns covering shipped systems on the live `RustToDust` engine stack (`Godot 4.7.2` Forward+ Vulkan, `Ymir.Box3D` rigid-body physics, `CultNet` multiplayer, and `HarfBuzz 15.2.0` `hb-gpu`) in build `rtd-20261206-1e86aaf`.

## Shipped Subsystems

1. **[Single-Draw-Call HarfBuzz `hb-gpu` Vulkan HUD](hbgpu-vulkan-hud.md)** — Shapes and draws every combat glyph, radar ring, and target lock box in one Vulkan draw call (`0.20–0.22 ms` at `1080p` on a GTX 1070, `0 B/frame` steady-state managed allocations).
2. **[0.5 m swisstopo DEM, Unified Compute Terrain & Tiled Box3D Physics](sion-dem-and-tiled-physics.md)** — Streams a `6145×6145` elevation grid from Switzerland's national topographic survey across shared `192 m` tiles for GPU crater baking (`0.37 ms/frame`), demand-paged physics, and persistent match-to-match scars.
3. **[Zero-Ambient SDFGI Lighting & Gradient-Offset Volumetric Plumes](sdfgi-lighting-and-volumetrics.md)** — Combines half-resolution indirect lighting and AgX tonemapping (`62 FPS`, `p95 = 13.28 ms` at `1080p` on a GTX 1070) with four-pass compute smoke plumes and live graphics settings (`Menu → Settings → Graphics`).
4. **[Thermal Grid Chassis, Ballistics & Netcode (`CultNet` + `Ymir`)](thermal-grid-ballistics-netcode.md)** — Runs conductive 2D chassis grids, mid-match module salvage, and multi-stage ordnance graphs on a `60 Hz` authoritative server under a `1,152 B` UDP snapshot cap and a `3×3` client prediction window.
5. **[Upright Mech Walkers (`Ymir` Box3D)](upright-mech-walkers.md)** — Drives all `7` bipedal and quadruped mech chassis from one shared geometry specification on angular-locked upright capsules with 3D spherical foot reach, flat-roof landings, and shortest-arc hip roll.
6. **[Watertight CGA Destructible Sion City & Swisstopo Foliage](watertight-cga-sion-and-foliage.md)** — Packs `2,319` pre-partitioned Sion buildings (`25,567` structural zones, `12.31 MiB`) with collapse cascades and `0.006–0.017 ms` in-place index patching (`61.1 FPS` steady-state combat at `1080p` on a GTX 1070), alongside `6,500` LiDAR-placed trees driven by 3D blast wind.
