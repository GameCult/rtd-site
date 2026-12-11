---
title: Upright Mech Walkers (Ymir Box3D)
description: Unified WalkerGeometrySpec upright angular-locked Box3D capsules, 3D spherical foot reach with cliff pull-in, flat-roof landings, and shortest-angle ±PI HipRoll interpolation across all 7 mech chassis.
---

Seven of the `15` combat chassis (five bipeds and two quadrupeds) walk on articulated legs solved by 2-bone and 3-bone inverse kinematics in `WalkerLocomotion` and animated through `VehicleRigAnimator` and `WalkerFootstepTracker`. Every walker runs through one parameterized `WalkerGeometrySpec` descriptor without per-chassis ID branches, riding on upright capsules (`AddCapsule` with `LockAngularX`, `LockAngularZ`, and `DisableContactRecycling`) inside `Ymir.Box3D`, GameCult's custom native rigid-body physics library.

## Angular-Locked Capsules & Unified Roof Traversal

```mermaid
flowchart LR
  SP["WalkerSurfaceProbe (TerrainField + Box3D)"] --> PRE["PreStepWalker (TryStep 0.65 m + Slope Guard + Yaw)"]
  PRE --> STEP["Box3DSoaWorld.Step (AddCapsule + LockAngularX/Z + DisableContactRecycling)"]
  STEP --> POST["PostStepWalker (Reground 0.75 m + PelvisOffset + SecondaryLean)"]
  POST --> NET["SnapshotCodec (+5 B/walker) & VehicleRigAnimator"]
```

Previously, box colliders balanced by virtual righting torques caught on Sion's `0.5 m` elevation terraces and fought contact impulses on steep slopes. Now `ArenaSession` spawns each walker as a vertical `AddCapsule` rigid body with `LockAngularX | LockAngularZ | DisableContactRecycling` so the `Box3D` solver resolves wall deflection directly without reusing stale contact manifolds across vertical steps.

`WalkerSurfaceProbe` queries both `TerrainField` and `Box3D` static geometry, including intact flat Sion building roofs, so `PreStepWalker` clears `0.65 m` curbs and masonry rubble with `TryStep` and `PostStepWalker` holds unified ride height via `Reground` (`0.75 m`) across crests and rooftop edges.

To preserve weight cues on an upright capsule, `PostStepWalker` computes two visual offsets that replicate inside `SnapshotCodec` at `+5 B` per walker:

- **`PelvisOffset`:** A damped vertical and lateral offset blending weight shift toward the planted leg, stride vaulting, sprint crouch, slope height adjustment, and heel compression.
- **`SecondaryLean`:** A second-order damped torso spring driven by horizontal acceleration, turn rate, and leg damage. Bipeds clamp dynamic lean to `±8°` per axis; dorsal quadrupeds align up to `12°` with the support plane plus `<= 2.5°` of dynamic lean (`<= 14.5°` combined tilt).

`VehicleRigAnimator` applies both offsets to the chassis rig while transforming world-space `FootNormal` by the inverse body rotation so foot plates stay flush on slopes and roofs. Locking pitch and roll in `Box3D` removes physical toppling across all `7` chassis weights so stairs, curbs, and flat roofs traverse deterministically while visible inertia stays within each chassis type's lean limits.

## 3D Spherical Foot Reach, Cliff Pull-In & `±PI` `HipRoll`

Swing feet project a forward velocity offset from the hip socket's horizontal motion before clamping inside `MaxStepRadius`:

$$\Delta \mathbf{p}_{\text{step}} = \mathbf{v}_{\text{hip},xz} \,(0.52\,T)$$

where $\mathbf{v}_{\text{hip},xz}$ is current horizontal hip velocity (chassis linear velocity plus yaw angular velocity crossed with the hip offset) and $T$ is effective stride duration. Swing arcs lift with $\sin(\pi u)$ clearance over normalized phase $u \in [0, 1]$, then resolve final foot targets in 3D spherical reach space (`WalkerGeometrySpec`) around the hip socket:

- **Cliff pull-in:** When a forward step probe lands beyond a sharp drop-off (such as a crater rim, retaining wall, or flat Sion roof ledge) outside 3D spherical leg reach, `WalkerLocomotion` clamps the horizontal offset onto the reach sphere and, when vertical drop still exceeds leg length, steps radially inward toward the hip until the sole hits solid ground beneath the chassis, keeping IK legs from locking straight.
- **Shortest-angle `±PI` `HipRoll` interpolation:** Rapid yaw turns and strafing reversals wrap raw Euler hip roll angles across `±180°`. `VehicleRigAnimator` normalizes `HipRoll` deltas into `[-π, π]` before smoothing so legs swing cleanly across the short arc during tight urban pivots.
- **Non-negative swing-envelope clamp & reach finiteness guards:** Because single-precision `MathF.PI` rounds slightly above $\pi$, `MathF.Sin(MathF.PI * 1.0f)` evaluates just below zero, causing fractional power `MathF.Pow(env, 1.40f)` to return `NaN` at the end of a swing phase. `WalkerLocomotion.ComputeSwingEnvelope` and `ComputeSwingArcFactor` clamp the sine envelope with `MathF.Max(0f, ...)` before exponentiation, while `SampleGroundAt` and `ClampSoleToReach` reject non-finite inputs before resolving the spherical reach clamp above.
