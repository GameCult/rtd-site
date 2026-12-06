---
title: Zero-Ambient SDFGI Lighting & Gradient-Offset Volumetric Plumes
description: Zero-ambient 3-cascade SDFGI + AgX, PostSky compute volumetric plumes with Mixwell analytical vortex brushes, Gabor cone-width octave LOD, Smolder 4-moment MBOIT smoke shadows (0.016 ms), and Alps horizon clouds.
---

Early outdoor captures looked flat under harsh alpine sun because three separate lighting compensators were lifting shadow floors simultaneously: non-zero `AmbientLightEnergy`, shadowless fill lights, and self-emitting fog and smoke floors. While those offsets kept dark steel readable, they washed out sunlit walls and turned dense smoke cores milky gray.

Removing all ambient lifters and tuning Godot 4.7 Forward+ SDFGI, AgX tonemapping, and a five-pass `PostSky` (Godot's post-sky compositor stage) compute volumetric pipeline brought frame time on a GTX 1070 at `1080p` to **`62 FPS` (`p95 = 13.28 ms`)** while restoring deep charcoal smoke contours and hard valley shadow contrast.

![Zero-ambient indirect lighting across Sion with AgX tonemapping and post-tonemap contrast grading](../media/lighting-sdfgi-sion.webp)

![Zero-ambient indirect lighting across the procedural desert mesas and dunes](../media/lighting-sdfgi-desert.webp)

## Killing Black-Floor Lifters, SDFGI & Alpine Sky

`AtmosphereSystem` enforces zero flat ambient injection across every lighting layer. `WorldEnvironment` runs with `AmbientLightEnergy = 0.0` (`AmbientSource.Disabled`), pulling indirect sky and terrain bounce strictly from 3-cascade half-resolution SDFGI (`SdfgiMinCellSize = 0.8 m`, `SdfgiYScale = 75%`, `SdfgiBounceFeedback = 0.60`, `SdfgiEnergy = 0.85`, 4 rays per probe, 10-frame convergence) paired with SSAO (`Radius = 1.15 m`, `Intensity = 1.85`) for foot and tire grounding.

Atmospheric haze avoids shadow-floor lifting as well: near froxel volumetric fog (`0..460 m` on Sion, `0..380 m` on Desert) runs with `VolumetricFogAmbientInject = 0.0` and `VolumetricFogEmissionEnergy = 0.0`, while far depth-based aerial perspective (`FogSkyAffect = 0.0`) leaves the analytical sky lookup tables untouched. On Sion, `AlpineHorizonRenderer` welds a `36 km × 36 km` baked Valais Alps horizon skirt (`alpine_horizon.bin`) around the `±1,536 m` playable perimeter with valley-height aerial perspective, while `sky_atmosphere.gdshader` layers animated fBm cirrus and curved-dome cumulus clouds with directional sun self-shadowing directly over the Bruneton/Hillaire `skyview_lut`.

`TonemapMode = Agx` (`TonemapAgxWhite = 6.0`, `TonemapAgxContrast = 1.50`, `TonemapExposure = 0.84`) rolls off bright muzzle flashes and blackbody fireballs without hue-shifting amber plumes to yellow. Immediately afterward—strictly after AgX and normalized additive HDR bloom (`GlowHdrThreshold = 1.0`), before the HUD—`film_grain.gdshader` applies `pow(src.rgb, vec3(1.32))` plus midtone-weighted interleaved gradient noise to deepen compressed shadow rolloff without touching HUD crispness.

## Five-Pass Volumetric Plumes & MBOIT Smoke Shadows (`PostSky`)

```mermaid
flowchart LR
  P0["Pass 0: flow_field_step.glsl (64x24x64 RGBA16F ping-pong)"] --> GF["Global rtd_flow_field (Texture3Drd)"]
  P0b["Pass 0b: smoke_mboit_splat.glsl (512x512 4-moment sum14 + b0)"] --> P2
  P0b --> P3
  GF --> P2["Pass 2: volumetric_raymarch.glsl (Mixwell 48-brush RDF + Gabor LOD + MBOIT)"]
  P1["Pass 1: volumetric_tile_cull.glsl (16x16 tiles, 128-slot Bitonic sort)"] --> P2
  P2 --> P3["Pass 3: volumetric_composite.glsl (depth-normal smoke shadow + 3x3 upsample)"]
```

Pass 0b (`smoke_mboit_splat.glsl`) evaluates up to `48` emitter capsules per light-space tile on a `512 × 512` grid in `0.016 ms`, accumulating optical depth `b0` (`R16F`) and four pre-multiplied transmittance moments `sum14` (`RGBA16F`) along the sun vector. Pass 1 (`volumetric_tile_cull.glsl`) subdivides the march target into `16 × 16` tiles, tests up to `128` active emitter capsules against each tile's frustum and maximum linearized depth, and runs an adaptive shared-memory Bitonic sort over packed `(entryDistance, emitterIndex)` keys so only the `24` closest emitters reach the raymarcher sorted front-to-back. Pass 2 (`volumetric_raymarch.glsl`) intersects each pixel against its tile's `<= 24` capsules, sorts hit intervals by entry distance `t0`, and advances a monotonic sweep-line cursor—admitting and retiring capsules across each step interval and leaping straight to the next `t0` whenever no emitter is active.

Multiplying a radial plume density by 3D noise breaks silhouette continuity and creates floating disconnected blobs. `volumetric_raymarch.glsl` evaluates up to `48` divergence-free Mixwell analytical vortex brushes (`evalMixwellVortices`) to swirl plume coordinates and applies a gradient-offset SDF law where two octaves of `triNoise3dLod` ($n_1, n_2$) only displace $d_{\text{norm}}$, the radial distance from the plume centerline divided by emitter radius:

$$d_{\text{warped}} = \text{clamp}\!\left(d_{\text{norm}} - \left((n_1 - 0.45 n_2 - 0.11)\cdot 0.88\cdot(0.35 + 0.65\min(d_{\text{norm}}, 1))\right),\ 0,\ 1.2\right)$$

Because $d_{\text{norm}}$ increases monotonically outward, displacing $d_{\text{norm}}$ curls outer smoke billows while keeping interiors solid. Inside `triNoise3dLod`, each octave multiplies by a Gaussian cone-width attenuation factor $\exp(-4.934802\,(w_{\text{cone}} f_i)^2)$ and fades smoothly toward its octave mean once weight drops below `0.04`, keeping distant plumes free of sub-pixel shimmer. Accumulated smoke density $\rho$ and core combustion temperature `coreSignal` (radial falloff $(1 - d_{\text{warped}})^{2.35}$ modulated by $n_1, n_2$) then separate scattering from emission: an inverse-density soot factor $\frac{1}{1 + 4.6 \rho}$ keeps thick interiors dark charcoal while focusing Henyey-Greenstein sun scattering and Hamburger 4-moment MBOIT self-shadowing onto outer vapor edges, and `smoothstep(0.72, 1.05, coreSignal)` gates `blackbodyRamp` emission strictly through turbulent crevices.

![Volumetric smoke burst and jet plume showing Mixwell analytical vortex curl and Gabor cone-width octave detail](../media/volumetric-mixwell-smoke.webp)

Pass 3 (`volumetric_composite.glsl`) evaluates MBOIT transmittance against screen-space depth and reconstructed world normals before tile early-out so overhead plumes cast soft directional sun shadows onto clear streets, buildings, and chassis underneath, then runs a `3 × 3` depth-aware bilateral upsample back onto the HDR scene buffer before tonemapping.

![Close-up of a gradient-offset volumetric smoke and combustion plume rendered before tonemapping](../media/plume-closeup.webp)

## Blast Advection (`rtd_flow_field`) & Live Graphics Settings

`flow_field_step.glsl` updates a camera-snapped `64 × 24 × 64` `RGBA16F` volume (`3.0 m` voxels covering `192 × 72 × 192 m`) every frame, advecting planetary wind alongside radial `ShockShell` blast impulses (`rgb` velocity and `a` shock pressure). `AtmosphereSystem` publishes that `Texture3Drd` globally as `rtd_flow_field`, driving plume shear, shock cavity carving, `GpuSparksSystem`, `ParticlePool`, and tree wind shaders from one vector field.

![Settings -> Graphics modal overlay with live-applied VFX resolution, sample count, and SDFGI controls](../media/settings-graphics.webp)

`GraphicsSettings` (`user://graphics_settings.json`) and `SettingsOverlay` expose live rendering controls through the `352 B` `VolumetricFrame` uniform buffer and `WorldEnvironment`. Switching `VFX / Fog Resolution` (`Half 0.5x`, `High 0.75x`, `Full 1.0x`) reallocates the march target and bypasses the `3 × 3` upsample at native `1.0x`, `Volumetric Sample Count` (`Low 8`, `Medium 10`, `High 16`, `Ultra 24`) scales raymarch step density in place without shader recompilation, and `SDFGI Quality` (`Off`, `Balanced`, `High`) reconfigures GI cascades immediately.
