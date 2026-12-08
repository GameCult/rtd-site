---
title: Sion 3 km × 3 km Three-Track City Pipeline
description: One-story Sion CGA facades, continuous global road aprons, glass PostAuto shelters, analytic terrain frustum culling, Late-Summer Valais trees with live overcast fog parity, polygon-contained hillside DEM sampling, and the 104.7 MiB Sion asset budget.
---

Building a playable `3,072 m × 3,072 m` recreation of Sion, Valais from swisstopo geospatial datasets runs across three coordinated offline-to-runtime tracks: **Buildings & Facades**, **Streets, Aprons & Civic Props**, and **Foliage, Meadow & Hillside Grounding**. The entire packaged map—elevation grids, LEADR micro-normals, `3,168` destructible buildings, `116.8 km` of curbed streets, `12,362` civic props, and `6,500` LiDAR-placed trees—fits in **`104.7 MiB`** (`109,815,230` bytes) on disk.

![Elevated view over Sion Old Town crépi facades, Cathédrale spire, olive Late-Summer Valais trees, and terraced Clavau hillsides](../media/sion-oldtown-valais-trees.webp)

## 1. One-Story CGA Buildings, Facades & Polygon-Contained Hillside DEM

`tools/maps/sion/cga_builder.py` partitions every `swissBUILDINGS3D 3.0` footprint into one-story structural wall bays across `245` populated `192 m` city tiles (`3,168` buildings, `43,500` structural zones):

- **Cavity-seated slabs and clean exterior reveals:** Floor slabs sit inside the exterior wall cavity so exterior facades stay continuous without slab-seam bands or buried ground-floor windows. Upper stories carry `3,381` cantilevered concrete balconies and `2,772` overhanging roof eaves verified against live terrain clearance.
- **District facade shaders:** Residential blocks in Old Town and central Sion render Valais *crépi* plaster with recessed window reveals, pale stone sills, off-white casements, and closed or half-lowered external *stores*. Vissigen blocks standardize on single-authority board-formed aggregate concrete (`pal=7`), while Ronquoz and SBB industrial halls render corrugated steel walls over concrete dados with frosted clerestory bands and level roller doors.
- **Polygon-contained steep-hillside DEM sampling:** Early bakes sampled elevation over a `5 × 5` axis-aligned bounding box around each footprint, which spilled outside concave or L-shaped hillside footprints and stretched concrete plinths down steep Clavau and Valère slopes. The baker now samples strictly inside each footprint polygon (`shapely.contains_xy` over a `9 × 9` grid, `representative_point()`, and up to `64` edge segments along walls longer than `5 m`). Concrete plinths split flush (`0.000 m` seam) in distant `LOD2` tile GLBs so hillside blocks seat cleanly at every distance.

```mermaid
flowchart LR
  SW["swisstopo DEM + swissBUILDINGS3D + swissTLM3D"] --> BLD["Track 1: cga_builder.py (3,168 bldgs, 43,500 zones, LOD2 GLBs)"]
  SW --> STR["Track 2: bake_sion_streets_props.py (RSTR streets/aprons + RDPR props)"]
  SW --> FOL["Track 3: bake_sion_trees.gd (21 Valais archetypes, 6,500 stems)"]
  BLD --> RT["Forward+ Vulkan Runtime (192 m Tile Lattice, 104.7 MiB Disk)"]
  STR --> RT
  FOL --> RT
```

## 2. Continuous Global Road Aprons, Glass Shelters & Analytic Frustum

`tools/maps/sion/bake_sion_streets_props.py` builds `streets_sion.rstr` (`7.50 MiB`), `tracks_sion.rdtk` (`0.17 MiB`), and `props_sion.rdpr` (`0.15 MiB`):

![Sunlit transparent glass PostAuto shelter, Swiss yellow bus zigzag along granite curb, paved urban apron, and Sion apartment block](../media/sion-postauto-shelter-zigzag.webp)

- **Continuous global urban aprons:** Sidewalks and building-to-curb infill aprons solve against one continuous global height field (audited to `<= 5 cm` continuity and `< 45°` slope), closing raw terrain gaps along Rue du Grand-Pont and sloped downtown corners.
- **Swiss street markings & glass PostAuto shelters:** Bus-stop yellow zigzags are tagged per-side and held `>= 3.5 m` clear of junction mouths, crosswalks, and continuous edge lines. `WorldPropRenderer` splits all `62` PostAuto shelters into an opaque structural MultiMesh (bronze frame, timber bench, timetable vitrine, yellow totem) and a separate alpha-blended tempered-glass MultiMesh batch alongside La Poste mailboxes, Clavau vine trellises, dark municipal street lanterns, and flow-animated Valais/Sion flags.
- **Abandoned-city night lighting:** At night, municipal street lanterns stay dark while `20` Imperial corner floodlight towers rake cold beams across evacuated Old Town facades and cobblestones, synchronized across networked matches.
- **Analytic 6-plane terrain frustum:** Godot's built-in `Camera3D.GetFrustum()` can lag by one frame after rapid camera turns or programmatic jumps. `TerrainQuadtree.BuildAnalyticFrustumPlanes` computes six inward-pointing unit-normal planes directly from the active camera basis and FOV (`1.03×` safety margin) so terrain and road tiles never pop on fast pans.

![Evacuated Sion Old Town Rue de Lausanne at night lit solely by Imperial floodlight tower beams over crépi facades and cobblestones](../media/sion-oldtown-night-floodlights.webp)

## 3. Late-Summer Valais Trees, Furrowed Bark PBR & Live Fog Parity

`tools/trees/bake_sion_trees.gd` packages `21` Valais tree archetypes (`12.11 MiB` in `trees/` plus `0.19 MiB` in `trees_sion.bin`) covering `6,500` LiDAR-placed stems:

- **Calibrated Valais palette & OpenGL `+Y` bark PBR:** Every archetype is calibrated to Late-Summer Valais olive-emerald foliage (`leaf_albedo_gain` and impostor gain within `0.95..1.05`, green channel capped at `<= 0.52`) paired with an OpenGL `+Y` tangent-space furrowed bark normal map (`bark_furrow_normal.png`), embedded branch bases, and `576 × 576` octahedral impostors for distant stands.
- **Clumped meadow drifts & live weather parity:** GPU-instanced `GroundCoverCompositorEffect` scatters clumped alpine meadow grass across valley fields and embankments (`0.68–0.83 ms` GPU on a GTX 1070) and consumes the same live `AtmosphereSystem` lighting and valley-fog globals (`rtd_lighting_env`, `rtd_weather_surface`) as terrain and tree shaders. Under heavy `OvercastFog` or `NightClear`, meadow understory washes smoothly into pale valley mist or dark moonlight without leaving charcoal silhouette blobs.

![Pont de Chandoline cable-stayed pylons and poplars emerging from live overcast Valais valley fog over clumped meadow grass](../media/sion-chandoline-overcast-fog.webp)

## 4. `104.7 MiB` Sion Asset Footprint Budget

| Asset Group | Files | Size (MiB) | Role |
| :--- | :--- | ---: | :--- |
| `heightmap_05m.u16z` | `1` (`6145 × 6145` zig-zag zlib) | `30.45` | `0.5 m` inner Sion DEM (`4.74 mm` precision) |
| `tiles/` (`city_*.rcga` + `city_lod2_*.glb`) | `245` tiles × LOD1/LOD2 | `21.71` | Watertight 1-story destructible city + distant LOD2 |
| `trees/` + `trees_sion.bin` | `21` archetypes + `6,500` stems | `12.30` | Valais meshes, `+Y` bark PBR, `576 × 576` impostors |
| `terrain_surface.png` + masks + veg density | `4` textures | `17.57` | `4096²` ortho albedo, surface/outer masks, veg density |
| `terrain_leadr_inner.u16z` | `1` (`2048 × 2048` RDLD v1) | `10.07` | LiDAR LEADR micro-normal slope statistics |
| `streets_sion.rstr` + `tracks_sion.rdtk` + `props_sion.rdpr` | `3` binaries | `7.82` | `116.8 km` curbed streets/aprons, `3,992` tracks, `12,362` props |
| `heightmap_outer.u16z` | `1` (`1537 × 1537`, `49.152 km`) | `2.69` | Outer Alpine valley horizon DEM |
| `buildings_cga.bin` + manifests + metadata | `3` files | `2.13` | City catalog index, support DAGs, raw roof tables |
| **Total (`assets/maps/sion/`)** | — | **`104.73`** | Full `3 km` arena + `49 km` Alpine ring |

See [Watertight CGA Destructible Sion City & Swisstopo Foliage](watertight-cga-sion-and-foliage.md) for the `uint64` support-mask fracture DAG and stationary VRAM index-patching pipeline.
