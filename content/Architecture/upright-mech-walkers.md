---
title: Upright Mech Walkers (Ymir Box3D ABI 22 — Work in Progress)
description: Active work in progress migrating bipedal and quadruped walkers from Hybrid B virtual-GRF box balancing to upright angular-locked Box3D capsules and Zero-Moment Point pelvis kinematics.
---

> [!WARNING] Work in Progress
> In the current build, walkers run **Hybrid B** virtual ground-reaction-force (GRF) box balancing in `WalkerLocomotion.cs`. `Ymir.Box3D` (GameCult's custom native rigid-body physics library) ABI 22 already exports `LockAngularX/Y/Z`, `DisableContactRecycling` (preventing the solver from reusing stale contact manifolds across vertical steps), `CastCapsuleClosest`, and `SetBodyMotion`, while the `RustToDust` integration (`AddCapsule` bodies, `WalkerSurfaceProbe`, `PreStepWalker`/`PostStepWalker`, and `+5 B` pelvis/lean network sync) is currently in build and not yet merged.

Seven of the 15 chassis (five bipeds and two quadrupeds) walk on articulated legs solved with 2-bone and 3-bone inverse kinematics (`WalkerLocomotion`) and synchronized to `VehicleRigAnimator` and `WalkerFootstepTracker`.

## Current Shipped Model: Hybrid B Virtual GRF

In the live build, `ArenaSession` spawns walkers as `AddBox` rigid bodies in `Box3DSoaWorld`. Each `60 Hz` tick, `WalkerLocomotion.StepWalker` computes a centroidal vertical spring-damper force toward the target ride height above sampled ground:

$$F_{y,\text{des}} = \max\!\left(0,\ m g + m k_p (y_{\text{target}} - y) + m k_d (\dot{y}_{\text{terrain}} - v_y)\right)$$

along with virtual pitch and roll restoring torques computed from `ComputeHullSlopeNormal` and `AlignUpToSlope`. Swing feet compute capture-point landing offsets:

$$\Delta \mathbf{p}_{\text{step}} = \mathbf{v}_H \,(0.56\,T) + \mathbf{v}_{\text{err}}\,k_{\text{capture}}$$

where $\mathbf{v}_H$ is current horizontal hip velocity, $T$ is effective stride duration, $\mathbf{v}_{\text{err}} = \mathbf{v}_H - \mathbf{v}_{H,\text{des}}$ is velocity tracking error, and $k_{\text{capture}} = 0.22 / \omega_0$ is the inverted-pendulum capture gain. Targets clamp inside `MaxLegReach` and advance along a normalized swing phase $u \in [0, 1]$ with a $\sin(\pi u)$ vertical clearance arc.

## Failure Modes on `0.5 m` Sion Terrain & Curbs

Testing Hybrid B against Sion's `0.5 m` elevation steps and building perimeters exposed two rigid-body solver failures alongside a separate footstep probing mismatch:

1. **Box hull snagging on `0.5 m` relief:** Sharp bottom corners on an `AddBox` collision proxy catch on `0.5 m` terrain terraces and vertical curb risers, forcing `StepWalker` to run extra forward height probes that inject upward lift during movement.
2. **Virtual torque fighting contact manifolds:** When one box corner clips a crater rim or building ledge, `Box3D` emits contact impulses that fight Hybrid B's virtual righting torque, causing pitch oscillation on steep slopes.

Separately from rigid-body balance, `WalkerFootstepTracker` currently clamps footstep dust and audio height down to `terrain.SampleHeight`, which pulls elevated curb footsteps below building plinths.

## In-Progress Target: ABI 22 Angular-Locked Capsules

```mermaid
flowchart LR
  SP["WalkerSurfaceProbe (TerrainField + Box3D)"] --> PRE["PreStepWalker (TryStep 0.65 m + Slope Guard + Yaw)"]
  PRE --> STEP["Box3DSoaWorld.Step (AddCapsule + LockAngularX/Z + DisableContactRecycling)"]
  STEP --> POST["PostStepWalker (Reground 0.75 m + ZMP PelvisOffset + SecondaryLean)"]
  POST --> NET["SnapshotCodec (+5 B/walker) & VehicleRigAnimator"]
```

The migration replaces virtual-GRF box balancing with kinematic-assisted rigid capsules built on `Ymir.Box3D` ABI 22:

- **Solver-enforced upright capsule:** Walkers spawn via `AddCapsule` with `LockAngularX | LockAngularZ | DisableContactRecycling`, letting the physics solver handle wall deflection and vertical support cleanly without pitch or roll tipping fights.
- **Unified `WalkerSurfaceProbe`:** Queries both `TerrainField` and `Box3D` static geometry so `TryStep(0.65 m)` clears curbs and rubble piles before `Box3DSoaWorld.Step`, and `Reground(0.75 m)` keeps walkers grounded over crest transitions in `PostStepWalker`.
- **Zero-Moment Point (ZMP) pelvis & lean kinematics:** `PostStepWalker` computes a damped `PelvisOffset` and dynamic acceleration-driven `SecondaryLean` (`±8°` per axis, `<= 14.5°` combined tilt) in `WalkerVisualSnapshot`, replicated in `SnapshotCodec` (`+5 B` per walker). `VehicleRigAnimator` applies `PelvisOffset` and `(LeanPitch, LeanRoll)` onto `ModelRoot.Transform` while transforming world-space `FootNormal` into the leaned body's local coordinate frame via the inverse body rotation so foot plates stay parallel to terrain slopes.
