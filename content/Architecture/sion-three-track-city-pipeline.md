---
title: Sion 3 km × 3 km Three-Track City Pipeline
description: Story-partitioned Sion CGA facades, continuous global road aprons, glass PostAuto shelters, analytic terrain frustum culling, Late-Summer Valais trees with matching live fog, polygon-contained hillside DEM sampling, and the 104.7 MiB Sion asset budget.
---

Building a playable `3,072 m × 3,072 m` recreation of Sion, Valais from swisstopo geospatial datasets combines a shared terrain-elevation base (`swissALTI3D` DEM, ortho imagery, and LiDAR micro-normals) with three coordinated city-asset tracks: **Buildings & Facades**, **Streets, Aprons & Civic Props**, and **Valais Trees & Foliage**. The entire packaged map (elevation grids, LEADR micro-normals, `3,168` destructible buildings, `116.8 km` of curbed streets, `12,362` civic props, and `6,500` LiDAR-placed trees) fits in **`104.7 MiB`** (`109,815,230` bytes) on disk.

![Elevated view over Sion Old Town crépi facades, Cathédrale spire, olive Late-Summer Valais trees, and terraced Clavau hillsides](../media/sion-oldtown-valais-trees.webp)

```mermaid
flowchart LR
  SW["swisstopo Inputs: swissALTI3D DEM + swissBUILDINGS3D + swissTLM3D Vector Map"] --> TER["Terrain Base: bake_sion.py (0.5 m & 49 km DEM, Ortho, LEADR)"]
  SW --> BLD["Track 1: cga_builder.py (3,168 bldgs, 43,500 zones, LOD2 GLBs)"]
  SW --> STR["Track 2: bake_sion_streets_props.py (RSTR streets/aprons + RDPR props)"]
  SW --> FOL["Track 3: bake_sion_trees.gd (21 Valais archetypes, 6,500 stems)"]
  TER --> RT["Forward+ Vulkan Runtime (192 m Tile Lattice, 104.7 MiB Disk)"]
  BLD --> RT
  STR --> RT
  FOL --> RT
```

## 1. Story-Partitioned CGA Buildings & Hillside DEM Grounding

`tools/maps/sion/cga_builder.py` applies Computer Generated Architecture (CGA) shape rules to partition every `swissBUILDINGS3D 3.0` footprint into story-height wall bays across `245` populated `192 m` city tiles (`3,168` buildings, `43,500` structural zones). Each structural zone is an independent breakable building segment (ground plinth, story-height wall bay, interior floor slab, column, or roof section) tracked as one bit in a building's `uint64` damage mask:

- **Cavity-seated slabs and clean exterior reveals:** Floor slabs sit inside the exterior wall cavity so exterior facades stay continuous without slab-seam bands or buried ground-floor windows. Upper stories carry `3,381` cantilevered concrete balconies and `2,772` overhanging roof eaves checked against live terrain clearance.
- **District facade shaders:** Residential blocks in Old Town and central Sion render textured Swiss *crépi* plaster with recessed window reveals, pale stone sills, off-white casements, and closed or half-lowered *stores* (external louvered shutters). Vissigen apartment blocks use uniform board-formed concrete across every wall, while Ronquoz and SBB rail and industrial yards render corrugated steel walls over concrete dados with frosted clerestory bands and level roller doors.
- **Polygon-contained steep-hillside DEM sampling:** Early bakes sampled elevation over a `5 × 5` axis-aligned bounding box around each footprint, which spilled outside concave or L-shaped hillside footprints and stretched concrete plinths down steep Clavau and Valère slopes. The baker now samples strictly inside each footprint polygon (`shapely.contains_xy` over a `9 × 9` grid, `representative_point()`, and up to `64` edge segments along walls longer than `5 m`). On sloped terrain, the engine's near-field destructible tile meshes (`LOD1`, `city_*.rcga`) extrude a concrete foundation plinth down to the lowest sampled footprint height so walls never float; the distant merged tile meshes (`LOD2`, `city_lod2_*.glb`) split that concrete plinth into its own flush `0.000 m` material sub-mesh so transitions from `LOD2` to `LOD1` stay seamless without streaking plaster down hillsides.

## 2. Continuous Global Road Aprons & Civic Props

`tools/maps/sion/bake_sion_streets_props.py` reads `swissTLM3D` (swisstopo's national topographic vector database of roads, tracks, and civic features) to bake `streets_sion.rstr` (`7.50 MiB`), `tracks_sion.rdtk` (`0.17 MiB`), and `props_sion.rdpr` (`0.15 MiB`):

![Sunlit transparent glass PostAuto shelter, Swiss yellow bus zigzag along granite curb, paved urban apron, and Sion apartment block](../media/sion-postauto-shelter-zigzag.webp)

- **Continuous global urban aprons:** Sidewalks and building-to-curb infill aprons solve against one continuous global height field (audited to vertical step error `<= 5 cm` and `< 45°` slope), closing raw terrain gaps along Rue du Grand-Pont and sloped downtown corners.
- **Swiss street markings & civic props:** Bus-stop yellow zigzags are tagged per side and held `>= 3.5 m` clear of junction mouths, crosswalks, and continuous edge lines. `WorldPropRenderer` splits the `62` PostAuto shelters across two dedicated MultiMesh batches: one opaque batch for the bronze frame, timber bench, timetable vitrine, and yellow stop totem, and one alpha-blended batch for the tempered-glass panes. Separate MultiMesh batches draw La Poste mailboxes, Clavau vine trellises, dark municipal street lanterns, and flow-animated Valais/Sion flags.

## 3. Late-Summer Valais Trees & Furrowed Bark PBR

`tools/trees/bake_sion_trees.gd` packages `21` Valais tree archetypes (`12.11 MiB` in `trees/` plus `0.19 MiB` in `trees_sion.bin`) covering `6,500` LiDAR-placed stems:

- **Calibrated Valais palette:** Every archetype is calibrated to Late-Summer Valais olive-emerald foliage (`leaf_albedo_gain` and impostor gain within `0.95..1.05`). Capping the green channel at `<= 0.52` prevents distant tree canopies from blowing out into radioactive neon green under AgX tonemapping.
- **OpenGL `+Y` furrowed bark & octahedral impostors:** Trunks bind a furrowed bark normal map (`bark_furrow_normal.png`) authored in OpenGL `+Y` tangent space to match Godot's Forward+ normal convention without inverted vertical shading, paired with embedded branch bases and `576 × 576` octahedral impostors for distant stands.

## 4. Runtime Culling, Meadow Shading & Night Lighting

At runtime, analytic culling, meadow shading, and synchronized night lighting keep the baked city consistent across camera jumps, weather shifts, and night matches:

- **Analytic 6-plane terrain frustum:** Godot's built-in `Camera3D.GetFrustum()` can lag by one frame after rapid camera turns or programmatic jumps. `TerrainQuadtree.BuildAnalyticFrustumPlanes` computes six inward-pointing unit-normal planes directly from the active camera basis and FOV (`1.03×` safety margin) so terrain and road tiles never pop on fast pans.
- **Clumped meadow drifts with shared weather lighting:** GPU-instanced `GroundCoverCompositorEffect` scatters clumped alpine meadow grass across valley fields and embankments (`0.68–0.83 ms` GPU on a GTX 1070) using the same live `AtmosphereSystem` lighting and valley-fog globals (`rtd_lighting_env`, `rtd_weather_surface`) read by terrain and tree shaders. Under heavy overcast fog or clear night skies, meadow understory fades smoothly into pale valley mist or dark moonlight without leaving charcoal silhouette blobs.
- **Abandoned-city night lighting:** At night, municipal street lanterns stay dark while `20` Imperial corner floodlight towers rake cold beams across evacuated Old Town facades and cobblestones, synchronized across networked matches.

![Pont de Chandoline cable-stayed pylons and poplars emerging from live overcast Valais valley fog over clumped meadow grass](../media/sion-chandoline-overcast-fog.webp)

Under clear night conditions, municipal lamps remain dark and Imperial floodlight towers provide the sole street-level illumination across Old Town:

![Evacuated Sion Old Town Rue de Lausanne at night lit solely by Imperial floodlight tower beams over crépi facades and cobblestones](../media/sion-oldtown-night-floodlights.webp)

## 5. `104.7 MiB` Sion Asset Footprint Budget

| Asset Group | Files | Size (MiB) | Role |
| :--- | :--- | ---: | :--- |
| `heightmap_05m.u16z` | `1` (`6145 × 6145` zig-zag zlib) | `30.45` | `0.5 m` inner Sion DEM (`4.74 mm` precision) |
| `tiles/` (`city_*.rcga` + `city_lod2_*.glb`) | `245` tiles × LOD1/LOD2 | `21.71` | Watertight story-partitioned destructible city + distant LOD2 |
| `trees/` + `trees_sion.bin` | `21` archetypes + `6,500` stems | `12.30` | Valais meshes, `+Y` bark PBR, `576 × 576` impostors |
| `terrain_surface.png` + masks + veg density | `4` textures | `17.57` | `4096²` ortho albedo, terrain/outer masks, veg density |
| `terrain_leadr_inner.u16z` | `1` (`2048 × 2048` RDLD v1) | `10.07` | LiDAR LEADR micro-normal slope statistics |
| `streets_sion.rstr` + `tracks_sion.rdtk` + `props_sion.rdpr` | `3` binaries | `7.82` | `116.8 km` curbed streets/aprons, `3,992` tracks, `12,362` props |
| `heightmap_outer.u16z` | `1` (`1537 × 1537`, `49.152 km`) | `2.69` | Outer Alpine valley horizon DEM |
| `buildings_cga.bin` + manifests + metadata | `3` files | `2.13` | City catalog index, support DAGs, raw roof tables |
| **Total (`assets/maps/sion/`)** | - | **`104.73`** | Full `3 km` arena + `49 km` Alpine ring |

See [Watertight CGA Destructible Sion City & Swisstopo Foliage](watertight-cga-sion-and-foliage.md) for the `uint64` support-mask fracture DAG and stationary VRAM index-patching pipeline.
