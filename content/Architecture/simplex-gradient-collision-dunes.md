---
title: Procedural Erg & Reg Dunes via Simplex Gradient Collision
description: Replacing flat-topped ridged simplex noise with wind-biased analytical crest modulation (Erg) and intra-cell gradient-collision roofs (Reg) in ~15 lines of GLSL/C#.
---

Standard ridged simplex noise (`pow(1.0 - abs(snoise(p)), k)`) fails quickly on desert terrain. Because 2D simplex gradients point uniformly around the circle, the zero-crossings (`n = 0`) form meandering closed loops that look like coiled snakes under low sun. Worse, `1.0 - |n|` equals `1.0` everywhere along `n = 0`, clamping every ridge crest across the map to the same flat ceiling.

To generate both deep-sand transverse dune fields (erg) and shallow-sand hummock flats (reg) across *Rust to Dust*'s `1,536 m × 1,536 m` Desert sector without shipping baked heightmaps, we replace isotropic ridged noise with two single-pass modifications to 2D simplex evaluation: wind-biased analytical derivative modulation for erg ridges, and pairwise vertex ramp collisions inside each simplex triangle for reg mounds. Both share exact CPU/GPU math so `Ymir.Box3D` collision heightfields and GPU terrain shaders stay synchronized without extra texture memory.

<div class="rtd-dune-lab" data-dune-lab>
  <div class="rtd-dune-header">
    <span>SIM // DUNE-NOISE-LAB</span>
    <span class="rtd-dune-telemetry" data-dune-telemetry>2X2 COMPARE // ZOOM 1.00x // PAN (3.00, 7.00)</span>
  </div>
  <div class="rtd-dune-modes" role="group" aria-label="Dune noise comparison modes">
    <button type="button" class="rtd-dune-mode-btn is-active" data-dune-mode="0" aria-pressed="true">2×2 Compare</button>
    <button type="button" class="rtd-dune-mode-btn" data-dune-mode="1" aria-pressed="false">Baseline Ridged</button>
    <button type="button" class="rtd-dune-mode-btn" data-dune-mode="2" aria-pressed="false">Wind-Biased Erg</button>
    <button type="button" class="rtd-dune-mode-btn" data-dune-mode="3" aria-pressed="false">Cell-Collision Reg (1-Oct)</button>
    <button type="button" class="rtd-dune-mode-btn" data-dune-mode="4" aria-pressed="false">Cell-Collision Reg (2-Oct)</button>
    <button type="button" class="rtd-dune-mode-btn" data-dune-mode="5" aria-pressed="false">Erg ↔ Reg Blend</button>
  </div>
  <div class="rtd-dune-viewport">
    <canvas class="rtd-dune-canvas" data-dune-canvas aria-label="Interactive WebGL procedural dune noise preview"></canvas>
    <div class="rtd-dune-compare-labels" data-dune-compare-labels aria-hidden="true">
      <span class="rtd-dune-quad-tag">01 // BASELINE RIDGED</span>
      <span class="rtd-dune-quad-tag">02 // WIND-BIASED ERG</span>
      <span class="rtd-dune-quad-tag">03 // CELL-COLLISION REG (1-OCT)</span>
      <span class="rtd-dune-quad-tag">04 // CELL-COLLISION REG (2-OCT)</span>
    </div>
    <div class="rtd-dune-fallback" data-dune-fallback hidden>
      WebGL is unavailable in this browser context. The GLSL formulations and reference percentiles for all four modes are documented below.
    </div>
  </div>
  <div class="rtd-dune-controls">
    <div class="rtd-dune-control">
      <div class="rtd-dune-control-head">
        <label for="dune-wind-bias">Wind Bias</label>
        <span class="rtd-dune-readout" data-dune-readout="windBias">0.72</span>
      </div>
      <input id="dune-wind-bias" type="range" min="0" max="1" step="0.01" value="0.72" data-dune-param="windBias" />
    </div>
    <div class="rtd-dune-control">
      <div class="rtd-dune-control-head">
        <label for="dune-sand-depth">Erg ↔ Reg Sand Depth</label>
        <span class="rtd-dune-readout" data-dune-readout="sandDepth">0.52</span>
      </div>
      <input id="dune-sand-depth" type="range" min="0" max="1" step="0.01" value="0.52" data-dune-param="sandDepth" />
    </div>
    <div class="rtd-dune-control">
      <div class="rtd-dune-control-head">
        <label for="dune-crest-curve">Crest Curve</label>
        <span class="rtd-dune-readout" data-dune-readout="crestCurve">1.65</span>
      </div>
      <input id="dune-crest-curve" type="range" min="0.80" max="3.50" step="0.05" value="1.65" data-dune-param="crestCurve" />
    </div>
    <div class="rtd-dune-control">
      <div class="rtd-dune-control-head">
        <label for="dune-sun-az">Sun Azimuth</label>
        <span class="rtd-dune-readout" data-dune-readout="sunAzimuth">315 deg</span>
      </div>
      <input id="dune-sun-az" type="range" min="0" max="360" step="1" value="315" data-dune-param="sunAzimuth" />
    </div>
    <div class="rtd-dune-control">
      <div class="rtd-dune-control-head">
        <label for="dune-sun-alt">Sun Altitude</label>
        <span class="rtd-dune-readout" data-dune-readout="sunAltitude">24 deg</span>
      </div>
      <input id="dune-sun-alt" type="range" min="5" max="75" step="1" value="24" data-dune-param="sunAltitude" />
    </div>
  </div>
  <div class="rtd-dune-footer-bar">
    <span>Drag canvas to pan; scroll wheel to zoom; switch to Erg ↔ Reg Blend to inspect sand-depth masking.</span>
    <div class="rtd-dune-actions">
      <button type="button" class="rtd-dune-action-btn" data-dune-reset-view>Reset View</button>
      <button type="button" class="rtd-dune-action-btn" data-dune-reset-params>Reset Params</button>
    </div>
  </div>
</div>
<script src="/static/dune-noise-preview.js" defer></script>

## Why Baseline Ridged Simplex Looks Artificial

In standard 2D ridged noise:

$$h_{\text{base}}(p) = \left(1 - |n(p)|\right)^k, \qquad k = 1.65$$

two structural defects appear immediately under oblique hillshading:

1. **Closed-loop isolines:** Isotropic gradient angles scatter zero-crossings (`n = 0`) in every direction, so ridges bend into closed rings and meandering loops instead of organizing perpendicular to prevailing wind.
2. **Flat `1.0` crest ceiling:** Along every point on `n = 0`, `1 - |n|` evaluates to `1.0` regardless of whether surrounding gradients are steep or nearly flat. Peak elevation never drops at saddles or ends of slipfaces (`crest_top8pct_std = 0.0280`, `p99 = 0.988`).

Anisotropic domain scaling alone stretches the loops along one axis without breaking their closed topology or introducing crest height variation.

## Wind-Biased Gradients & Analytical `|∂n/∂w|` Modulation (Erg)

Real transverse erg dunes align perpendicular to wind while still splitting at Y-junctions where slipfaces merge or terminate. Instead of sampling gradients uniformly on `[0, 2π)`, each lattice vertex hash `h` picks a sign toward `+w` or `-w` (`±π/2` when wind blows along `Y`) plus bounded angular jitter controlled by `windBias`:

```glsl
vec2 gradFromHash(float h, float windBias) {
  float ang = (h / 256.0) * (2.0 * PI);
  if (windBias > 0.001) {
    float signVal = mod(h, 2.0) < 0.5 ? 1.0 : -1.0;
    float upper = floor(h * 0.5);
    float jitter = (upper / 128.0 - 0.5) * 2.0 * (PI * 0.5 * (1.0 - windBias));
    ang = signVal * (PI * 0.5) + jitter;
  }
  return vec2(cos(ang), sin(ang));
}
```

Constraining gradients toward `±w` forces consecutive lattice rows with opposite signs to form parallel transverse crests while preserving natural Y-junction bifurcations whenever neighboring triangle corners share the same sign.

To remove the flat `1.0` crest ceiling without a second noise pass, we take the analytical wind-aligned directional derivative `∂n/∂w` (`dn/dy` for `+Y` wind) directly from the simplex sum:

$$\frac{\partial n}{\partial y} = 70 \sum_{i=0}^{2} \left( -8\, t_i^3 y_i d_i + t_i^4 g_{i,y} \right), \qquad t_i = \max(0, 0.5 - \|p_i\|^2)$$

Multiplying the ridge by normalized `|∂n/∂w|` concentrates sand mass where opposing windward/leeward slopes converge steeply and smoothly tapers crests down to zero at saddles where `∂n/∂w -> 0`:

```glsl
float evalErg(vec2 pw, float windBias, float crestCurve) {
  SimplexCell c = simplexCell(pw, windBias);
  float gradMod = clamp(abs(c.dny) / mix(3.2, 4.2, windBias), 0.0, 1.3);
  float ridge = pow(max(1.0 - abs(c.n), 1e-5), crestCurve);
  return clamp((ridge * (0.15 + 0.85 * gradMod) - 0.02) / 1.12, 0.0, 1.0);
}
```

Top-8% crest standard deviation rises nearly threefold from `0.0280` to `0.0812`, while median elevation drops from `0.444` to `0.201` as flat interdune troughs open between ridges.

## Simplex Cell Gradient-Collision Noise (Reg)

Shallow desert flats (reg) lack enough loose sand to build continuous transverse ridges; wind piles sand into separated crescentic mounds and irregular hummocks separated by exposed gravel pans.

Rather than inverting a smooth scalar field with `1 - |n|`, we can collide the signed linear ramps already computed inside each 2D simplex triangle. Every simplex cell has three corners `i ∈ {0, 1, 2}`, each with radial weight `w_i = t_i^4` and signed ramp `d_i = dot(g_i, x - v_i)`. For each corner pair `(i, j)`:

- `opp_ij = clamp(0.5 * (1.0 - dot(g_i, g_j)), 0.0, 1.0)` measures how directly the two vertex gradients oppose each other (`1.0` for head-on collision, `0.0` when parallel).
- `max(0.0, min(0.45 + d_i, 0.45 + d_j))` forms a sharp `C^0` roof along the bisector `d_i == d_j` where the two ramps intersect.
- Multiplying by `sqrt(w_i * w_j)` forces every pair's contribution to zero on the opposite triangle edge (`w_i = 0` or `w_j = 0`), preserving `C^0` continuity across simplex cell boundaries with zero edge seams.

```glsl
float cellCollision(vec2 pw, float windBias) {
  SimplexCell c = simplexCell(pw, windBias);
  float opp01 = clamp(0.5 * (1.0 - c.g01), 0.0, 1.0);
  float opp12 = clamp(0.5 * (1.0 - c.g12), 0.0, 1.0);
  float opp20 = clamp(0.5 * (1.0 - c.g20), 0.0, 1.0);

  float r01 = max(0.0, min(0.45 + c.d0, 0.45 + c.d1)) * opp01 * sqrt(c.w0 * c.w1 + 1e-9);
  float r12 = max(0.0, min(0.45 + c.d1, 0.45 + c.d2)) * opp12 * sqrt(c.w1 * c.w2 + 1e-9);
  float r20 = max(0.0, min(0.45 + c.d2, 0.45 + c.d0)) * opp20 * sqrt(c.w2 * c.w0 + 1e-9);
  return r01 + r12 + r20;
}
```

One octave creates isolated mounds over broad level pans (`p50 = 0.021`, `crest_top8pct_std = 0.1097`). Adding a second higher-frequency octave (`+ 0.28 * cellCollision(pw * vec2(1.9, 2.1) + vec2(5.1, 3.7), windBias - 0.05)`) breaks single-scale cell spacing into wind-aligned hummock clusters with secondary windward ripples (`p50 = 0.070`, `crest_top8pct_std = 0.1008`).

## Quantitative Comparison (`512 × 512` Reference Grid)

Measured over the `6.0 × 14.0` domain-warped reference field (`crestCurve = 1.65`, normalized to `[0, 1]` before percentile extraction):

| Mode | `p50` | `p90` | `p99` | `crest_top8pct_std` | Morphology |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1. Baseline Ridged` | `0.444` | `0.879` | `0.988` | `0.0280` | Closed snakes, flat `1.0` ceiling |
| `2. Wind-Biased Erg` | `0.201` | `0.556` | `0.811` | `0.0812` | Transverse crests, Y-junctions, saddle tapering |
| `3. Cell-Collision Reg (1-Oct)` | `0.021` | `0.467` | `0.836` | `0.1097` | Isolated mounds, wide flat interdune pans |
| `4. Cell-Collision Reg (2-Oct)` | `0.070` | `0.444` | `0.776` | `0.1008` | Multi-scale irregular hummock flats |

## Erg ↔ Reg Sand-Depth Blending & CPU/GPU Parity

In practice, desert sectors transition between deep sand basins and wind-scoured flats. Evaluating a low-frequency simplex mask biased by local sand depth blends `evalReg2` into `evalErg` in ~15 lines of arithmetic:

```glsl
float evalBlend(vec2 pw, float windBias, float sandDepth, float crestCurve) {
  SimplexCell dm = simplexCell(pw * vec2(0.18, 0.14) + vec2(3.7, 9.2), 0.0);
  float mask = smoothstep(0.18, 0.82, clamp(0.5 + 0.55 * dm.n + (sandDepth - 0.5) * 1.75, 0.0, 1.0));
  float erg = 0.08 + 0.92 * evalErg(pw, windBias, crestCurve);
  float reg = evalReg2(pw, windBias, crestCurve);
  return mix(reg, erg, mask);
}
```

Raising `erg` by a `0.08` floor offset relative to `reg` reflects accumulated sand volume inside deep basins so dune trains step slightly up from exposed pavement. Because every step uses deterministic 2D lattice hashing, trig/polynomial arithmetic, and closed-form simplex terms, the exact same routine compiles cleanly in both GLSL compute/fragment shaders and server-side C# `TerrainField` generation for `Ymir.Box3D` collision tiles.
