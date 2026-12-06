---
title: Architecture
description: Engineering teardowns and captures for Rust to Dust subsystems.
---

Six subsystem teardowns covering shipped systems on the live `RustToDust` engine stack (`Godot 4.7.2` Forward+ Vulkan, `Ymir.Box3D` rigid-body physics, `CultNet` multiplayer, and `HarfBuzz 15.2.0` `hb-gpu`) in build `rtd-20261206-edb25ed` (`278/278` Release xUnit tests passing, `0` Vulkan `--gpu-validation` errors).

## Shipped Subsystems

1. **[Single-Draw-Call HarfBuzz `hb-gpu` Vulkan HUD](hbgpu-vulkan-hud.md)** — Shapes and draws every combat glyph, radar ring, target paperdoll, ballistic lead pip, and `1..6` weapon group matrix in one Vulkan draw call (`0.20–0.22 ms` at `1080p` on a GTX 1070, `0 B/frame` steady-state managed allocations), paired with the visual ANSI-104 + 5-button mouse Controls menu.
2. **[0.5 m swisstopo DEM, Unified Compute Terrain & Tiled Box3D Physics](sion-dem-and-tiled-physics.md)** — Streams a `6145×6145` elevation grid across shared `192 m` tiles for GPU crater baking (`0.37 ms/frame`), demand-paged physics, `116.8 km` of curbed Swiss streets (`RSTR`), `3,992` hillside dirt tracks (`RDTK`), and persistent match-to-match scars.
3. **[Zero-Ambient SDFGI Lighting & Gradient-Offset Volumetric Plumes](sdfgi-lighting-and-volumetrics.md)** — Combines half-resolution indirect lighting and AgX tonemapping (`62 FPS`, `p95 = 13.28 ms` at `1080p` on a GTX 1070) with Mixwell analytical vortex brushes, Gabor cone-width octave LOD, Smolder 4-moment MBOIT smoke shadows (`0.016 ms`), matte blast craters, and Alps horizon clouds.
4. **[Thermal Grid Chassis, Ballistics & Netcode (`CultNet` + `Ymir`)](thermal-grid-ballistics-netcode.md)** — Runs conductive 2D chassis grids, mid-match salvage, LOS-restricted homing missiles, fog-of-war `IBotBrain` AI, deterministic 16-thread `ArenaBench` OpenSkill ratings, and Kill-Shot Cam on `CultNet` `ProtocolVersion 2` (`1,152 B` UDP snapshot cap, `3×3` client prediction).
5. **[Upright Mech Walkers (`Ymir` Box3D)](upright-mech-walkers.md)** — Drives all `7` bipedal and quadruped mech chassis from one shared geometry specification on angular-locked upright capsules with 3D spherical foot reach, flat-roof landings, shortest-arc hip roll, and finite swing-envelope bounds.
6. **[Watertight CGA Destructible Sion City & Swisstopo Foliage](watertight-cga-sion-and-foliage.md)** — Packs `3,168` pre-partitioned Sion buildings (`29,011` structural zones) including landmarks, Pont de Chandoline, and Clavau dry-stone walls, `12,362` civic props, multi-layer Valais wall stratigraphy, 4-sided procedural windows, and `6,500` LiDAR-placed trees driven by 3D blast wind.
