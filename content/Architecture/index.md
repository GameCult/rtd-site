---
title: Architecture
description: Engineering teardowns and captures for Rust to Dust subsystems.
---

Eight engineering teardowns covering the `RustToDust` stack (`Godot 4.7.2` Forward+ Vulkan, `Ymir.Box3D` rigid-body physics, `CultNet` UDP networking, `HarfBuzz 15.2.0` `hb-gpu` Vulkan text and HUD rendering, and planned `Thing 2` menu migration). Pages 3 through 8 describe subsystems shipped in live Win64 Release #5 (`rtd-20261208-29d53b2`, `ProtocolVersion 4`); pages 1 and 2 also document merged next-build city-pipeline and `ProtocolVersion 5` battle-royale milestones.

## Subsystems

1. **[Sion 3 km × 3 km Three-Track City Pipeline](sion-three-track-city-pipeline.md)** — Packages a playable `3 km × 3 km` Swiss Alpine city into `104.7 MiB`, solving steep-hillside building grounding, seamless street aprons, valley-calibrated foliage, and fast-pan frustum culling *(includes next-build milestones)*.
2. **[Self-Evolving ArenaBench AI League & BR Loot Economy](arenabench-ai-league-and-br-economy.md)** — Trains a `9`-slot autonomous bot roster across Solo and Trios matches while pacing escalating battle-royale loot waves and closing armor-swap exploits *(includes next-build milestones)*.
3. **[Single-Draw-Call HarfBuzz `hb-gpu` Vulkan HUD](hbgpu-vulkan-hud.md)** — Eliminates retained UI tree overhead by rendering every combat glyph, radar ring, target paperdoll, and weapon matrix in one Vulkan draw call (`0.20–0.22 ms` at `1080p` on a GTX 1070, `0 B/frame` steady-state managed allocations).
4. **[0.5 m swisstopo DEM, Unified Compute Terrain & Tiled Box3D Physics](sion-dem-and-tiled-physics.md)** — Streams a `6145×6145` elevation grid across shared `192 m` tiles so GPU crater baking (`0.37 ms/frame`), demand-paged rigid-body physics, and persistent match-to-match scars avoid monolithic heightfield rebuilds.
5. **[Zero-Ambient SDFGI Lighting & Gradient-Offset Volumetric Plumes](sdfgi-lighting-and-volumetrics.md)** — Pairs half-resolution indirect lighting and AgX tonemapping (`62 FPS`, `p95 = 13.28 ms` at `1080p` on a GTX 1070) with a 5-pass compute volumetric plume and smoke-shadow pipeline (`0.016 ms`).
6. **[Thermal Grid Chassis, Ballistics & Netcode (`CultNet` + `Ymir`)](thermal-grid-ballistics-netcode.md)** — Simulates conductive 2D chassis heat grids, localized armor stripping, and multi-stage ordnance under a strict `1,152 B` UDP snapshot cap with `3×3` client prediction.
7. **[Upright Mech Walkers (`Ymir` Box3D)](upright-mech-walkers.md)** — Drives all `7` bipedal and quadruped walkers from one shared geometry specification on upright physics capsules with 3D foot reach and flat-roof landings.
8. **[Watertight CGA Destructible Sion City & Swisstopo Foliage](watertight-cga-sion-and-foliage.md)** — Fractures pre-partitioned Sion buildings in place via a `uint64` support-mask graph and stationary VRAM index patching (`0.006–0.017 ms` per breach), paired with blast-wind foliage.
