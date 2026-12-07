---
title: Rust to Dust
description: Salvage-grid vehicular and mech combat in a 3 km Swiss Alpine valley, with engineering teardowns and live Sion lobby telemetry.
---

<section class="rtd-hero">
  <div class="rtd-hero-rail">
    <span>SION SECTOR // 46.2331N 7.3606E</span>
    <span>BUILD // rtd-20261207-6afbb1c</span>
  </div>
  <div class="rtd-hero-copy">
    <h1>RUST TO DUST</h1>
    <p>Salvage-grid vehicular and mech combat across a 3 km Swiss Alpine valley around Sion. Twelve contenders drop in by orbital pod inside a shrinking ring, fighting rival pilots and gilded Imperial spectators while bolting salvaged weapons onto live thermal chassis mid-match.</p>
    <div class="rtd-hero-actions">
      <a class="rtd-btn rtd-btn-primary" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/download/rtd-20261207-6afbb1c/RustToDust-win64-rtd-20261207-6afbb1c.zip">DOWNLOAD WIN64 &middot; 162.3 MiB</a>
      <a class="rtd-btn" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/tag/rtd-20261207-6afbb1c">RELEASE NOTES // 6AFBB1C</a>
      <a class="rtd-btn" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/download/rtd-20261207-6afbb1c/SHA256SUMS.txt">SHA256SUMS</a>
    </div>
    <p style="margin-top: 0.9rem;">Extract the Win64 archive (<code>170,149,222</code> bytes, SHA-256 <code>f6c0b8da9cf1da3eda75c184cc857867f60a1be908979549aa992998e121217f</code>), run <code>RustToDust.exe</code>, and join <code>"Yggdrasil Sion Lobby"</code> at <code>159.195.114.249:3076</code> (<code>rtd.gamecult.org:3076</code>) or launch a solo match against bots offline. The live lobby runs <code>ProtocolVersion 2</code> (<code>ClientVersion "rtd-7a"</code>), so older Release #3 (<code>"rtd-6a"</code>) clients must update to connect; live Sion weather is enabled on the server.</p>
  </div>
</section>

<div class="rtd-telemetry" data-rtd-lobby-status>
  <div class="rtd-telemetry-cell rtd-telemetry-link">
    <span class="rtd-telemetry-label">LINK</span>
    <span class="rtd-telemetry-value"><span class="rtd-telemetry-pip" aria-hidden="true"></span>STANDBY</span>
  </div>
  <div class="rtd-telemetry-cell">
    <span class="rtd-telemetry-label">NODE</span>
    <span class="rtd-telemetry-value">SION LOBBY</span>
  </div>
  <div class="rtd-telemetry-cell">
    <span class="rtd-telemetry-label">CREW</span>
    <span class="rtd-telemetry-value">--/--</span>
  </div>
  <div class="rtd-telemetry-cell">
    <span class="rtd-telemetry-label">SECTOR</span>
    <span class="rtd-telemetry-value">SION</span>
  </div>
  <div class="rtd-telemetry-cell">
    <span class="rtd-telemetry-label">STATE</span>
    <span class="rtd-telemetry-value">DIRECT</span>
  </div>
  <div class="rtd-telemetry-cell rtd-telemetry-endpoint">
    <span class="rtd-telemetry-label">ENDPOINT</span>
    <span class="rtd-telemetry-value"><code>rtd.gamecult.org:3076</code></span>
  </div>
</div>

![Jackal buggy locking onto a rival contender with top-center armor paperdoll, ballistic lead pip, and G1-G6 weapon group matrix](media/target-paperdoll-weapons.webp)

<section class="rtd-panel">

## What the Game Is

*Rust to Dust* drops 12 contenders—solo or in squads—into a shrinking arena ring. Knocked-out pilots can drop back in via mid-match orbital redeployments until the final ring closes; the last contender or squad left standing wins the match. On the ground, you pilot one of 15 chassis spanning wheeled buggies, tracked tanks, VTOL craft, four-legged walkers, and tall bipedal mechs. Salvaged weapons bind across six customizable weapon groups (`1..6` across `LMB`, `RMB`, `MMB`, and keyboard keys `4`, `5`, `6`, plus `G` alpha strike and chain-fire) alongside a live armor readout and ballistic lead pips for visible locked foes. Around the perimeter orbit three tiers of Imperial spectators—heavy gilded Tourist walkers, agile Patron hunters, and stealthy Exemplar escorts—who stay neutral until provoked. Opening fire near them triggers a lethal hunt under live Imperial Broadcast commentary, while bringing one down drops high-tier Imperial weapons and multi-stage ordnance onto the field.

Every vehicle and mech is simulated as a physical 2D thermal grid:

- **Conductive heat and operating bands:** Firing weapons or pushing a supercharged engine heats the cells under that hardpoint; heat then spreads into neighboring cells and cools through exposed hull edges and active radiators. Each weapon, engine, and radiator peaks across a warm operating plateau: cold idle engines and heavy guns run slightly below peak output until combat warms them up, and sustained fire past the upper threshold drops efficiency to zero, stalling weapons or cutting thrust.
- **Localized armor and module stripping:** Incoming shots hit specific grid cells mapped from the impact point on the hull. Once a cell's armor strips to zero, overflow damage hits the core hull and any hardpoint whose supporting cells are all destroyed goes offline; on bipedal and quadruped walkers, leg armor loss slows movement and turning.
- **Field salvage and multi-stage weapons:** Destroyed hulls and orbital supply drops scatter 9 human salvage modules, 6 Imperial Tourist parts, and procedurally rolled multi-stage weapons—from airburst flak and prism lances to MIRV sub-munition carriers and loitering laser drones. Pull alongside a crate or wreck to bolt salvaged gear straight into an open hardpoint (auto-assigned to an empty weapon group without overwriting existing bindings) or swap into an intact chassis mid-match.

That combat plays out over a `3,072 m × 3,072 m` Swiss Alpine valley built from swisstopo (Switzerland's national topographic survey) elevation data centered on Sion alongside a `1,536 m × 1,536 m` desert testbed. Artillery craters, blast scorches, and tire tracks deform the ground, alter vehicle and projectile collision, and carry over across rounds until a server reset. Across Sion, `3,168` destructible buildings (`29,011` structural zones)—including Tourbillon, Valère, Cathédrale, Stade de Tourbillon, Gare SBB, the walkable and destructible Pont de Chandoline with open underpasses, and Clavau dry-stone vineyard walls—peel from exterior plaster down to fieldstone cobbles, clay brick, concrete rebar, and gneiss before collapsing when load-bearing walls fail. They sit along `116.8 km` of curbed urban Swiss streets, `3,992` hillside dirt tracks, `12,362` roadside props (PostAuto shelters, vine trellises, and wind- and blast-animated 13-star Valais flags), and `6,500` mapped trees that bend in blast wind, char under shell fire, or snap beneath heavy walkers.

## Release #4 Notes (`rtd-20261207-6afbb1c`)

Build `rtd-20261207-6afbb1c` passes `367/367` Release xUnit tests with `0` Vulkan `--gpu-validation` errors and `0` stderr errors on the exported Win64 executable. The live `"Yggdrasil Sion Lobby"` at `159.195.114.249:3076` (`rtd.gamecult.org:3076`) runs `ProtocolVersion 2` (`ClientVersion "rtd-7a"`) with live Sion weather enabled. Dedicated teardowns for the new Release #4 systems are queued next; see [Architecture](Architecture/) for the underlying subsystem baselines.

- **Live Sion weather, night fighting, and 3D clouds:** Matches pull live Sion meteorological data from Open-Meteo by default (overridable in `GAME` settings) to set time-of-day lighting, moonlit night visibility with vehicle headlamps, and storm or fog radar-lock range limits. Overhead, volumetric 3D raymarched cumulonimbus clouds cast ground shadows and crepuscular godrays (`0.450 ms` clouds and `0.038 ms` godrays at `1080p` on a GTX 1070), while `16,384` GPU rain and snow particles mask cleanly under roofs and bridges.
- **On-hit Valère masonry breaches:** Fortified Valère curtain walls fracture on impact into `2 m × 2 m` cells of `84` interlocking *opus emplecton* stones (two-faced stone masonry with a rubble core, instanced from a single `1.418 MiB` baked cell template). Unsupported upper courses cascade down to the parapet coping, collapsed masonry stamps persistent limestone rubble mounds and slope-aligned stone piles onto the ground, breach edges seal with solid mitered end-caps, and static `Ymir.Box3D` wall colliders swap in place with zero added active physics slots.
- **Sion street junctions and `0.50 m` / `49.152 km` terrain:** Sion's road network rebuilds `517` filleted intersection clusters and `35` roundabouts (`0` overlapping decks, `0` collision mismatches) so road decks, curbs, and physics collision surfaces align cleanly. A single `49.152 km × 49.152 km` Continuous Distance-Dependent LOD (`CDLOD`) terrain keeps `0.50 m` vertex spacing up close and extends the `3 km` arena into distant Alpine ridges, paired with `139,264` GPU-indirect grass, scrub, and 3D limestone scree instances (`0.13 ms` GPU).
- **Flat-roof structures:** Commercial and industrial flat roofs add 3D perimeter parapets, stairhead bulkheads, HVAC units, skylight ridges, and angled Valais solar arrays.
- **Oak copses and momentum-driven tree toppling:** Sion adds multi-stem oak copses alongside single-trunk trees, and tree breaking now evaluates hull momentum (`mass × speed`) to topple full canopies physically.
- **Stock-hull Exemplar escorts:** Imperial Exemplar escorts drop their custom frames and fight in the stock `Raptor` mech fitted with three standard human salvage parts (an autocannon, a diesel core, and a copper radiator), relying on stealth and accurate gunnery instead of exclusive hull stats.
- **Tactical radar and `GAME` settings:** The combat HUD adds a `400 m` heading-up 3D tactical radar and crate/supply-drop beacons. A new `GAME` settings tab saves player callsign and default weather preferences between runs.

</section>

![Volumetric 3D cumulonimbus storm clouds casting ground shadows and GPU rain streaks over Tourbillon castle and Sion](media/sion-storm-break.webp)

![Breach in the Valère fortress wall showing interlocking two-faced stone masonry, rubble core, and persistent hillside rubble mound](media/sion-valere-wall-breach.webp)

![Jackal buggy illuminating Place de la Planta and 13-star Valais flags with its headlamp under a moonlit Alpine night sky](media/sion-night-headlamp.webp)

![Breached Sion Old Town building showing stripped crépi plaster over moellons stone masonry, cracked windows, and exposed 3D floor slabs and columns](media/sion-valais-stratigraphy.webp)

## Sections

<div class="rtd-index-grid">
  <a class="rtd-index-card" href="/Architecture/">
    <span class="rtd-index-kicker">01 // ARCHITECTURE</span>
    <span class="rtd-index-title">Subsystem Teardowns</span>
    <span class="rtd-index-desc">Six shipped engineering teardowns: single-draw-call Vulkan HUD with weapon groups and target paperdoll, 0.5 m swisstopo terrain and curbed Swiss streets, lighting and volumetric smoke shadows, thermal-grid netcode and ArenaBench, upright mech walkers, and 3,168 destructible Sion buildings with layered masonry damage.</span>
    <span class="rtd-index-cue">ACCESS CHANNEL -&gt;</span>
  </a>
  <a class="rtd-index-card" href="/Lore/">
    <span class="rtd-index-kicker">02 // LORE</span>
    <span class="rtd-index-title">Setting &amp; World Notes</span>
    <span class="rtd-index-desc">Sion valley theater history, factions, and operational field dossiers.</span>
    <span class="rtd-index-cue">ACCESS CHANNEL -&gt;</span>
  </a>
</div>
