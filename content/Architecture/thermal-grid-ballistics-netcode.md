---
title: Thermal Grid Chassis, Ballistics & Netcode (CultNet + Ymir)
description: Conductive 2D chassis thermal grids, cell-level armor stripping, multi-stage ordnance graphs, LOS homing missiles, Kill-Shot Cam, fog-of-war IBotBrain AI, 16-thread ArenaBench, 60 Hz Ymir.Box3D physics, and CultNet ProtocolVersion 2.
---

Hitpoint pools treat a vehicle as one number until it explodes. *Rust to Dust* simulates every hull as a conductive 2D grid of armor cells and hardpoint rectangles, ties weapon fire and impacts directly to local cell temperature, and replicates combat state and terrain deformation across `CultNet` (GameCult's UDP networking stack) under a `1,152 B` unreliable datagram cap.

## Conductive 2D Chassis Grids

`Catalog` loads `15` distinct chassis spanning wheeled buggies, tracked tanks, VTOL craft, quadruped walkers, and bipedal mechs, alongside `9` human salvage modules and `6` Imperial Tourist modules. Wheeled, tracked, VTOL, and quadruped hulls map onto a top-down `Dorsal` grid; bipedal walkers map onto an upright front-facing `Coronal` silhouette grid.

```mermaid
flowchart TD
  F["Weapon Fire / Engine Thrust / Beam Hit"] --> INJ["InjectHeat(x, y) / Cell Thermal Mass"]
  INJ --> SUB["50 Hz+ Substeps (subDt <= 0.02 s)"]
  SUB --> COND["4-Neighbor Conduction: pairCond * (T_nb - T) * subDt"]
  SUB --> RAD["Border-Only T^4 Radiative Cooling + Active Radiators"]
  RAD --> PERF["Trapezoidal Performance(T) Curve per Mounted Module"]
  PERF --> EFF["Weapon Cooldown / Drive Thrust / Cooling Power"]
```

Inside `ChassisGrid.StepHeat`, thermal simulation advances in substeps clamped to `subDt <= 0.02 s`. Each active cell exchanges heat symmetrically across its east and south edges using the pair's mean conductivity, visiting every four-neighbor boundary once per substep while conserving energy across hardpoint boundaries. Only perimeter cells (`BorderCells[x, y]`) radiate heat according to $T^4$, while active radiators subtract `CoolingPower * Performance(T)` across their footprint cells.

Every mounted module evaluates `ModuleSpec.Performance(T)`, returning `1.0` across `[OptimalTemp - PlateauWidth/2, OptimalTemp + PlateauWidth/2]` and ramping linearly down to `0` at `MinTemp` and `MaxTemp`. Because cells initialize at `20°C` (`AmbientTemp`) while high-output weapons and supercharged engines enter full plateau efficiency around `30°C–40°C`, cold gear warms up slightly during initial fire before excess sustained heat pushes past the upper shoulder into thermal stall.

## Localized Armor Stripping & Mid-Match Salvage

When a round hits, `ChassisGrid.ApplyHit` projects the local impact point differently by grid plane: `Dorsal` hulls project `(right, forward)` outward toward the nearest perimeter cell facing the impact vector, whereas `Coronal` bipedal walkers map `(right, height)` directly onto the nearest active silhouette cell. Damage subtracts from that cell's armor first, spilling any overflow into `CoreHp`.

A mounted weapon, engine, or radiator remains functional while at least one cell under its hardpoint holds armor above zero (`IsHardpointOperational`). On walkers, left and right leg-cell armor ratios feed `GetLegIntegrities`, reducing drive thrust and turn rate as legs lose plating. Crates and destroyed hulls drop physical modules and wrecks: `TryQuickBoltOrCargo` mounts picked-up gear straight into the first matching empty hardpoint rectangle or stashes it in cargo, and `SwapChassis` transfers compatible mounted gear into a field wreck while preserving core health ratio.

## Multi-Stage `OrdnanceGraph` & `60 Hz` `Ymir.Box3D` Physics

`OrdnanceGraph` models hitscan beams, ballistic shells, rocket-boosted salvos, homing missiles, loitering laser drones, and stationary mines as directed trees (`OrdnanceNodeDef`). Nodes attach `WhileAlive` periodic pulse emitters and up to six trigger conditions (`Impact`, `Timeout`, `Altitude`, `Proximity`, `StageElapsed`, `Apex`) driving `Detonate`, `Split`, `Transition`, or `Fizzle` outcomes; for example, a sabot carrier splitting into homing sub-munitions at apex or an airburst flak shell detonating on proximity.

At load or weapon-generation time, `OrdnanceGraphValidator.ValidateAndFlatten` rejects cyclic graphs and non-finite fields, enforces a maximum tree depth of `4` and `<= 16` peak sub-spawns per shot, and flattens the tree into `<= 32` indexed nodes so `OrdnanceRuntime` steps projectiles in flat arrays with zero runtime recursion or heap allocation. Server `ArenaSession` owns the authoritative `60 Hz` `Ymir.Box3D` simulation (GameCult's custom native rigid-body physics library; `Box3DSoaWorld`, capacity `1024`), calling `Box3DPhysicsTileSync.EnsureTilesAlongRay` to page in `192 m` terrain tiles along raycasts before `CastRayClosest`.

## `CultNet` Replication & `3×3` Prediction Window

```mermaid
flowchart LR
  IN["ClientInputPacket (38 B UDP)"] --> SRV["ServerMatchHost + ArenaSession (60 Hz Ymir.Box3D)"]
  SRV -->|"latest (unreliable <= 1152 B UDP)"| CLI["RemoteArenaSession Client View"]
  SRV -->|"schema (reliable ZLib scars + SimEvents + 576 m radius bubble)"| CLI
  CLI --> PRED["Client Prediction World (60 Hz, cap 256)"]
  SYNC["Box3DPhysicsTileSync 3x3 Window (576 m x 576 m)"] --> PRED
```

`SnapshotCodec` splits replication across two channels on `CultMesh` (GameCult's channel-framing and message-routing layer inside `CultNet`):

- **`"latest"` (unreliable, latest-state-wins UDP):** Strictly capped at **`1,152 B`** on the wire (`42 B` `CultNetRudp` packet header plus `52 B` `CultMesh` frame header leaves **`1,058 B`** maximum payload per datagram). `EncodeCorePvs` packs quantized poses, velocities, health, heat, and visibility-filtered contender, walker, and spectator states inside that ceiling even at worst-case 12-contender density.
- **`"schema"` (`ChannelSchema`, reliable ordered UDP):** Delivers `InitialMatchStateDto` (including ZLib-compressed `PersistentScars` from `ArenaScarLedger`), reliable loadout/drop/broadcast `SimEvent`s, live Sion weather updates via `WeatherUpdatedEvent`, and `TerrainStampEvent`s streamed as peers enter a **`576 m` circular radius** around each terrain scar. Settled fortress-wall breaches replicate via `WallBreachEvent`, carrying an 11-byte (`84`-bit) missing-stone mask per breached cell plus the stamped rubble mound so late-joining clients reconstruct the finished breach directly without replaying falling-stone physics.
- **`3 × 3` client prediction window:** `RemoteArenaSession` runs a `256`-body local `Ymir.Box3D` prediction world replaying buffered `38 B` `ClientInputPacket`s on rollback, while `Box3DPhysicsTileSync.SyncWindow` slides a `3 × 3` grid (`halfTileRadius: 1`, spanning `576 m × 576 m` around the player) of `0.5 m` heightfield tiles so predicted movement stays deterministic without holding the entire `3,072 m` valley in prediction memory.
- **Weapon groups & target lock carriers (`ProtocolVersion 2`):** `ClientInputPacket` (`38 B`) packs the per-tick fire-group mask in byte `34` and targeting operation plus explicit target ID in bytes `35..37`, while `EncodeCorePvs` adds a `+4 B` lock header (`LockedStableId`, quantized `LockProgress`, and `HasLiveLos` flags). Reliable `ChannelSchema` carries `SetWeaponGroupsCmdMsg` updates and peer-gated `LockedTargetTelemetryEvent` armor snapshots emitted solely to the locking peer while `HasLiveLos` holds.
- **Live lobby compatibility:** The `"Yggdrasil Sion Lobby"` (`159.195.114.249:3076`) requires `ProtocolVersion 2` (`ClientVersion "rtd-7a"`).

## LOS Homing Missiles, Kill-Shot Cam & `ArenaBench` AI

- **Line-of-sight homing missiles:** Homing stages inside `OrdnanceGraph` steer only toward targets inside the shooter's active Potentially Visible Set (PVS) and unbroken line of sight, dropping lock guidance when terrain or intact Sion masonry breaks sightlines.
- **Danger-gated Kill-Shot Cam:** Finishing blows trigger `KillShotCamController` only when `IsOutOfDanger` passes; nearby unseen or visible threats (`65 m` / `140 m` danger radii), recent hits, or player input suppress activation or immediately cancel an active orbit. Solo matches ramp time scale down to `0.18×`, while Multiplayer matches hold strictly at `1.0×` so simulation timing never drifts for other peers.
- **Fog-of-war `IBotBrain` and 16-thread `ArenaBench`:** AI contenders consume visibility-filtered observations through the `IBotBrain` interface, matching the information rules applied to human players. Offline balance sweeps execute inside `ArenaBench` across `16` deterministic simulation threads and score chassis and bot policies with OpenSkill (`Weng-Lin`) ratings. See [Self-Evolving ArenaBench AI League & BR Loot Economy](arenabench-ai-league-and-br-economy.md) for the `50+`-promotion `Utility`/`GOAP`/`BehaviorTree` champion league, contested Patron loot waves, field repair beacons, and ratio-monotonic armor swap rules.
