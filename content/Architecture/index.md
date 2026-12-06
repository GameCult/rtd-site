---
title: Architecture
description: Engineering teardowns and captures for Rust to Dust subsystems.
---

Six subsystem teardowns covering shipped systems on the live `RustToDust` engine stack (`Godot 4.7.2` Forward+ Vulkan, `Ymir.Box3D` rigid-body physics, `CultNet` multiplayer, and `HarfBuzz 15.2.0` `hb-gpu`) in build `rtd-20261206-1e86aaf`.

## Shipped Subsystems

1. **[Single-Draw-Call HarfBuzz `hb-gpu` Vulkan HUD](hbgpu-vulkan-hud.md)** — Batches all combat HUD typography, radar rings, and target lock boxes into one Vulkan draw call at `0.20–0.22 ms` (`1080p`, GTX 1070) with `0 B/frame` steady-state managed allocations, paired with live `Menu → Settings → Graphics` controls.
2. **[0.5 m swisstopo DEM, Unified Compute Terrain & Tiled Box3D Physics](sion-dem-and-tiled-physics.md)** — Streams a `6145×6145` Swiss Alpine heightmap across shared `192 m` tiles for GPU compute crater baking (`0.37 ms/frame` on GTX 1070), demand-paged physics, and persistent match-to-match scars.
3. **[Zero-Ambient SDFGI Lighting & Gradient-Offset Volumetric Plumes](sdfgi-lighting-and-volumetrics.md)** — Uses half-resolution indirect lighting and AgX tonemapping (`62 FPS`, `p95 = 13.28 ms` at `1080p` on GTX 1070) paired with four-pass compute plumes and live graphics controls.
4. **[Thermal Grid Chassis, Ballistics & Netcode (`CultNet` + `Ymir`)](thermal-grid-ballistics-netcode.md)** — Ties conductive 2D chassis grids, mid-match module salvage, and multi-stage ordnance graphs to a `60 Hz` authoritative server under a `1,152 B` UDP snapshot cap and a `3×3` client prediction window.
5. **[Upright Mech Walkers (`Ymir` Box3D ABI 22)](upright-mech-walkers.md)** — Runs all 7 mech chassis through one `WalkerGeometrySpec` on upright angular-locked `Box3D` capsules (`LockAngularX/Z`, `DisableContactRecycling`) with 3D spherical foot reach, flat-roof landings, and shortest-angle `±PI` `HipRoll` interpolation.
6. **[Watertight CGA Destructible Sion City & Swisstopo Foliage](watertight-cga-sion-and-foliage.md)** — Packs `2,319` watertight Sion buildings (`25,567` structural zones, `5,780` LOD2 solids, `12.31 MiB` total) with DAG collapse cascades and `0.006–0.017 ms` in-place index patching (`61.14 SteadyFPS` on GTX 1070), plus `6,500` swisstopo LiDAR-placed Sion trees driven by `rtd_flow_field` blast wind.
