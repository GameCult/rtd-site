---
title: Upright Mech Walkers (Ymir Box3D ABI 22)
description: Unified WalkerGeometrySpec upright angular-locked Box3D capsules, 3D spherical foot reach with cliff pull-in, flat-roof landings, and shortest-angle ±PI HipRoll interpolation across all 7 mech chassis.
---

Seven of the `15` combat chassis (five bipeds and two quadrupeds) walk on articulated legs solved by 2-bone and 3-bone inverse kinematics in `WalkerLocomotion` and animated through `VehicleRigAnimator` and `WalkerFootstepTracker`. Every walker runs through one parameterized `WalkerGeometrySpec` descriptor without per-chassis ID branches, riding on `Ymir.Box3D` ABI 22 upright capsules (`AddCapsule` with `LockAngularX`, `LockAngularZ`, and `DisableContactRecycling`).

## Angular-Locked Capsules & Unified Roof Traversal

```mermaid
flowchart LR
  SP["WalkerSurfaceProbe (TerrainField + Box3D)"] --> PRE["PreStepWalker (TryStep 0.65 m + Slope Guard + Yaw)"]
  PRE --> STEP["Box3DSoaWorld.Step (AddCapsule + LockAngularX/Z + DisableContactRecycling)"]
  STEP --> POST["PostStepWalker (Reground 0.75 m + ZMP PelvisOffset + SecondaryLean)"]
  POST --> NET["SnapshotCodec (+5 B/walker) & VehicleRigAnimator"]
```

Sharp box colliders catch on Sion's `0.5 m` elevation terraces and fight virtual righting torques on steep slopes. `ArenaSession` spawns each walker as a vertical `AddCapsule` rigid body with `LockAngularX | LockAngularZ | DisableContactRecycling` so the `Box3D` solver resolves wall deflection directly without reusing stale contact manifolds across vertical steps:

- **Step clearance & roof landings:** `WalkerSurfaceProbe` queries both `TerrainField` and `Box3D` static geometry—including intact flat Sion building roofs—so `PreStepWalker` clears `0.65 m` curbs and masonry rubble with `TryStep` and `PostStepWalker` holds unified ride height via `Reground` (`0.75 m`) across crests and rooftop edges.
- **Zero-Moment Point (ZMP) pelvis & lean:** `PostStepWalker` computes a damped `PelvisOffset` and acceleration-driven `SecondaryLean` (`±8°` per axis, `<= 14.5°` combined tilt) in `WalkerVisualSnapshot`, serialized inside `SnapshotCodec` at `+5 B` per walker. `VehicleRigAnimator` applies `PelvisOffset` and `(LeanPitch, LeanRoll)` onto `ModelRoot.Transform` while transforming world-space `FootNormal` by the inverse body rotation so foot plates stay flush on slopes and roofs.

Locking pitch and roll in `Box3D` trades physical toppling dynamics for deterministic stair, curb, and flat-roof traversal across all `7` chassis weights, keeping inertia cues inside the clamped `±8°` visual lean envelope.

## 3D Spherical Foot Reach, Cliff Pull-In & `±PI` `HipRoll`

Swing feet compute capture-point landing offsets in horizontal hip velocity $\mathbf{v}_H$:

$$\Delta \mathbf{p}_{\text{step}} = \mathbf{v}_H \,(0.56\,T) + \mathbf{v}_{\text{err}}\,k_{\text{capture}}$$

where $T$ is stride duration, $\mathbf{v}_{\text{err}} = \mathbf{v}_H - \mathbf{v}_{H,\text{des}}$ is velocity tracking error, and $k_{\text{capture}} = 0.22 / \omega_0$ is the inverted-pendulum capture gain. Swing arcs lift with $\sin(\pi u)$ clearance over normalized phase $u \in [0, 1]$, then resolve final foot targets in 3D spherical reach space (`WalkerGeometrySpec`) around the hip socket:

- **Cliff pull-in:** When a forward step probe lands beyond a sharp drop-off—such as a crater rim, retaining wall, or flat Sion roof ledge—outside spherical leg reach, `WalkerLocomotion` pulls the foot target inward along the radial reach vector onto solid footing beneath the chassis, keeping IK joints unextended.
- **Shortest-angle `±PI` `HipRoll` interpolation:** Rapid yaw turns and strafing reversals wrap raw Euler hip roll angles across `±180°`. `VehicleRigAnimator` normalizes `HipRoll` deltas into `[-π, π]` before smoothing so legs swing cleanly across the short arc during tight urban pivots.
