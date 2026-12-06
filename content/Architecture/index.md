---
title: Architecture
description: Engineering teardowns and captures for Rust to Dust subsystems.
---

Six subsystem teardowns: four covering shipped systems on the live `RustToDust` engine stack (`Godot 4.7.2` Forward+ Vulkan, `Ymir.Box3D` rigid-body physics, `CultNet` multiplayer, and `HarfBuzz 15.2.0` `hb-gpu`), and two covering active systems still in build.

## Shipped Subsystems

1. **[Single-Draw-Call HarfBuzz `hb-gpu` Vulkan HUD](hbgpu-vulkan-hud.md)** — Batches all combat HUD typography, radar rings, and target lock boxes into one Vulkan draw call at `0.229 ms` (`1080p`, GTX 1070) with `0 B/frame` steady-state managed allocations.
2. **[0.5 m swisstopo DEM, Unified Compute Terrain & Tiled Box3D Physics](sion-dem-and-tiled-physics.md)** — Streams a `6145×6145` Swiss Alpine heightmap across shared `192 m` tiles for GPU compute crater baking (`0.37 ms/frame` on GTX 1070), demand-paged physics, and persistent match-to-match scars.
3. **[Zero-Ambient SDFGI Lighting & Gradient-Offset Volumetric Plumes](sdfgi-lighting-and-volumetrics.md)** — Removes flat ambient offsets in favor of half-resolution indirect lighting and AgX tonemapping (`62 FPS`, `p95 = 13.28 ms` at `1080p` on GTX 1070) paired with four-pass compute plumes and live graphics controls.
4. **[Thermal Grid Chassis, Ballistics & Netcode (`CultNet` + `Ymir`)](thermal-grid-ballistics-netcode.md)** — Ties conductive 2D chassis grids, mid-match module salvage, and multi-stage ordnance graphs to a `60 Hz` authoritative server under a `1,152 B` UDP snapshot cap and a `3×3` client prediction window.

## Active Work in Progress & Planned Pipeline

5. **[Upright Mech Walkers (`Ymir` Box3D ABI 22 — Work in Progress)](upright-mech-walkers.md)** — Migrates bipedal and quadruped walkers from virtual ground-reaction-force box balancing to upright angular-locked capsules and Zero-Moment Point pelvis kinematics.
6. **[Watertight CGA Destructible Sion City & Real Species Foliage (Planned / In Build)](watertight-cga-sion-and-foliage.md)** — Turns `2,319` Sion buildings into closed, destructible shape-grammar zones and populates the valley with Valais-accurate tree stands bent by blast wind.
