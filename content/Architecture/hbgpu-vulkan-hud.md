---
title: Single-Draw-Call HarfBuzz hb-gpu Vulkan HUD
description: How Rust to Dust renders all combat HUD typography, radar vectors, and target overlays in one Vulkan draw call at 0.20–0.22 ms on a GTX 1070 with zero steady-state GC allocations.
---

Combat HUDs with shifting numeric readouts, world-projected lock boxes, radar blips, and multi-cell thermal schematics stress retained UI trees. Updating dozens of Godot `Control` labels and `_Draw()` widgets every frame rebuilds canvas items, fragments dynamic font atlases, allocates managed strings, and multiplies draw calls across the frame loop.

To remove widget-tree overhead from the combat frame, `RustToDust.HbGpu` and `HbGpuCanvas` batch every combat HUD glyph, bar, bracket, and radar ring into one `RenderingDevice` draw call backed by HarfBuzz 15.2.0 `hb-gpu`.

![Combat HUD over Sion rendered in one Vulkan draw call using HarfBuzz hb-gpu and Monaspace Krypton](../media/hud-hbgpu-sion.webp)

## Native `rtd_hbgpu.dll` Footprint

The C17 shim under `native/rtd_hbgpu/` links HarfBuzz 15.2.0 (`harfbuzz` and `harfbuzz-gpu`) statically and exports eight C functions covering version reporting, embedded shader retrieval, variable-font lifecycle, UTF-16 text shaping, glyph curve encoding, and 2D vector path encoding. `CMakeLists.txt` disables ICU, FreeType, Cairo, Glib, font subsetting, rasterization, and CPU vector backends, compiling with whole-program optimization (`/O2 /GL /Gy` and `/OPT:REF /OPT:ICF /LTCG`).

The resulting Win64 `rtd_hbgpu.dll` weighs **`1.37 MiB`** and imports only `KERNEL32.dll`. It loads unmodified `Monaspace Krypton v1.400` (`Krypton.ttf`, `1,363,340` bytes at `2000` units per em) in compliance with SIL Open Font License 1.1 redistribution terms, caching font instances in `HbGpuFontCache` by `(FontId, weight, width, slant)`.

## Atlas Partitioning & Upload Flow

```mermaid
flowchart LR
  H["Hud.Sync (C#)"] --> W["HbGpuCommandWriter (80 B/quad, <= 4096 quads)"]
  H --> S["HbGpuBlobCache (glyphs + vector shapes)"]
  S --> A["HbGpuAtlasAllocator (262,144 texels RGBA16I)"]
  A --> U["RenderingDevice.TextureUpdate (1024x256 R16G16B16A16Sint)"]
  W --> B["SSBO Upload (<= 320 KiB)"]
  U --> D["1x DrawListDraw (6 procedural verts x quadCount)"]
  B --> D
  D --> T["R8G8B8A8Unorm Texture2Drd (PremultAlpha)"]
```

`HbGpuAtlasAllocator` partitions a `1024 × 256` signed-integer texture (`HB_GPU_ATLAS_2D`, `R16G16B16A16Sint`, `262,144` texels or `2.0 MiB`) into two regions: texels `[0..229,376)` form a persistent cache for shaped glyphs and static icons that resets between frames once occupancy passes `75%`, while texels `[229,376..262,144)` act as a per-frame ring for transient geometry such as curved heat arcs.

On the CPU side, `Hud` maintains pre-allocated character scratch buffers, pre-wrapped broadcast chyron line caches, and fixed staging arrays (`4096` `HbGpuQuadInstance` records at `80` bytes each). Both `HbGpuNativeTests` and the headless `Smoke` suite assert `0 B` of managed heap allocations across steady-state `Hud.Sync` loops. On the render thread, `HbGpuVulkanBackend` pushes newly encoded atlas spans in place via `RenderingDevice.TextureUpdate`, uploads the active slice of the quad storage buffer, and issues one `DrawListDraw` call generating six procedural vertices per quad instance into a premultiplied `R8G8B8A8Unorm` `Texture2Drd`.

## Analytic `FlagSolidRect` Fast Path vs Slug Bezier Bands

HarfBuzz's `_hb_gpu_slug` fragment evaluator decodes quadratic Bezier bands stored in the integer atlas at `v_blob_loc` to compute exact coverage for arbitrary curves. Running that band loop on every axis-aligned health bar, panel background, and crosshair tick spends unnecessary ALU cycles on straight edges.

`HbGpuQuadInstance` introduces `FlagSolidRect` (`v_flags & 2u`), mapping solid rectangles into em-space `[-500, 500]^2` and taking a direct analytic branch in the fragment shader, while glyphs and curved shapes enter `_hb_gpu_slug` with optional `hb_gpu_stem_darken` (`v_flags & 1u`):

```glsl
if ((v_flags & 2u) != 0u) {
    vec2 edgeDist = (500.0 - abs(v_em)) * pixelsPerEm;
    cov = clamp(min(edgeDist.x, edgeDist.y) + 0.5, 0.0, 1.0);
} else {
    cov = _hb_gpu_slug(v_em, pixelsPerEm, v_blob_loc);
    if ((v_flags & 1u) != 0u) {
        float ppem = hb_gpu_ppem(v_em, v_blob_loc);
        if (cov > 0.0 && cov < 1.0) {
            float brightness = dot(v_color.rgb, vec3(1.0 / 3.0));
            cov = hb_gpu_stem_darken(cov, brightness, ppem);
        }
    }
}
```

Euclidean box coverage for `FlagSolidRect` reduces to four scalar ALU operations per fragment:

$$\text{cov} = \text{clamp}\!\left(\min\!\left((500 - |v_{\text{em}}.x|)\,p_x,\ (500 - |v_{\text{em}}.y|)\,p_y\right) + 0.5,\ 0,\ 1\right)$$

where $p = (1 / \|\nabla v_{\text{em}}.x\|,\ 1 / \|\nabla v_{\text{em}}.y\|)$ is the inverse em-per-pixel Jacobian derived once from `dFdx` and `dFdy`. On a GTX 1070 at `1080p`, the entire combat HUD pass completes in **`0.20–0.22 ms` GPU time** in **`1` draw call**.

## Thermal Raster Under Vector Brackets

In the lower-left schematic panel, `InventoryGridControl` pairs a stateless interior cell shader (`inventory_grid.gdshader`) with `HbGpuCanvas` vector overlays. The interior shader samples a nearest-filtered `3W × H` metadata texture (encoding armor/module tints, an 8-bit neighbor mismatch mask for corner folding, cell flags, and hit flashes) together with a bilinear `W × H` thermal texture mapping `[20°C..200°C]` to continuous heat glow and `45°` fracture hatching across stripped cells. `HbGpuCanvas` then draws hardpoint L-brackets, hull outlines, stripped X-marks, compatibility highlights, and Krypton cell tags (`W` for Weapon, `E` for Engine, `R` for Radiator) into the parent HUD draw call.

## Planned Migration Off Godot Modal Controls

Pre-match menu screens (`MainMenu`, `LobbyScreen`, `ServerBrowser`, `SettingsOverlay`, and the `[F9]` network debug panel) rely on Godot `Control` nodes styled through `ImperialChrome` and `panel_chrome.gdshader`, with `Menu → Settings → Graphics` driving live `0.5x`/`0.75x`/`1.0x` VFX scaling, step-scaled raymarch quality, SDFGI presets, and display mode. Upcoming UI work migrates those modal panels and text inputs across the `thing_ffi` boundary into GameCult's `Thing 2` layout engine onto `HbGpuCanvas`, unifying the entire front end onto one renderer.
