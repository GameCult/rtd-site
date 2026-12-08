---
title: Rust to Dust
description: Salvage-grid vehicular and mech combat in a 3 km Swiss Alpine valley, with engineering teardowns and live Sion lobby telemetry.
---

<section class="rtd-hero">
  <div class="rtd-hero-rail">
    <span>SION SECTOR // 46.2331N 7.3606E</span>
    <span>BUILD // rtd-20261208-29d53b2</span>
  </div>
  <div class="rtd-hero-copy">
    <h1>RUST TO DUST</h1>
    <p>Salvage-grid vehicular and mech combat across a 3 km Swiss Alpine valley around Sion. Twelve contenders drop in by orbital pod inside a shrinking ring, fighting rival pilots and gilded Imperial spectators while bolting salvaged weapons onto live thermal chassis mid-match.</p>
    <div class="rtd-hero-actions">
      <a class="rtd-btn rtd-btn-primary" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/download/rtd-20261208-29d53b2/RustToDust-win64-rtd-20261208-29d53b2.zip">DOWNLOAD WIN64 &middot; 251.4 MiB</a>
      <a class="rtd-btn" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/tag/rtd-20261208-29d53b2">RELEASE NOTES // 29D53B2</a>
      <a class="rtd-btn" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/download/rtd-20261208-29d53b2/SHA256SUMS.txt">SHA256SUMS</a>
    </div>
    <p style="margin-top: 0.9rem;">Extract the Win64 archive (<code>263,566,466</code> bytes, SHA-256 <code>aa6421395f4fed924a1b782952d46d66e02797128fab62dcf8cdaf7d9716abd8</code>), run <code>RustToDust.exe</code>, and join <code>"Yggdrasil Sion Lobby"</code> at <code>159.195.114.249:3076</code> (<code>rtd.gamecult.org:3076</code>) or launch a solo match against bots offline. The live lobby runs <code>ProtocolVersion 4</code> (<code>ClientVersion "rtd-9a"</code>), so older Release #4 (<code>"rtd-7a"</code>) clients must update to connect; live Sion weather is enabled on the server.</p>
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

## Release #5 Notes (`rtd-20261208-29d53b2`)

Build `rtd-20261208-29d53b2` passes `125/125` Sion city/destruction tests and `123/123` bot/league Release xUnit tests, with `0` bytes of stderr across both exported Win64 windowed gates (Main Menu and Solo Sion orbital drop). The live `"Yggdrasil Sion Lobby"` at `159.195.114.249:3076` (`rtd.gamecult.org:3076`) runs `ProtocolVersion 4` (`ClientVersion "rtd-9a"`) with live Sion weather enabled. See [Architecture](Architecture/) for the underlying subsystem baselines.

- **One-story Sion buildings and whole-city facades:** All `3,168` Sion buildings (`43,500` structural zones) are rebaked into one-story wall bays with cavity-seated floor slabs, removing exterior slab seams and buried ground-floor windows. Residential blocks render continuous Valais *crépi* plaster with recessed reveals, pale sills, off-white casements, closed and half-lowered external *stores*, `3,381` upper-floor cantilevered concrete balconies, and `2,772` overhanging roof eaves; Vissigen uses board-formed concrete with anodized windows and Ronquoz/SBB uses corrugated steel halls with concrete dados, frosted clerestory bands, and level roller doors.
- **City-wide multi-material destruction kits:** Concrete with rebar, masonry, steel, timber, and floor slabs fracture and expose material-appropriate breach geometry across all Sion districts, paired with shared CC0 PBR textures on walls, cliffs (with distance-octave anti-tiling), streets, sidewalks, granite curbs, and SBB rail ballast.
- **Nocturnal intersection floodlights:** Twenty corner floodlight towers illuminate evacuated Sion streets at night, synchronized across networked matches.
- **Thing 2 UI and HarfBuzz-GPU text:** Main Menu, Lobby, Server Browser, Settings, and the interactive ANSI-104 Controls diagram run on Thing 2 and HarfBuzz-GPU, removing legacy Godot font and panel chrome assets.
- **50-promotion tactical bot roster:** Offline Solo and live server matches now field evolved Utility, GOAP, and BehaviorTree champions trained across `50` promoted ArenaBench generations, with per-group thermal weapon cycling, pitched ballistic lead, ordnance dodge, and Sion cover peeking.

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
