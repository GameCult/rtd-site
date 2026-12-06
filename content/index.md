---
title: Rust to Dust
description: Salvage-grid vehicular and mech combat in a 3 km Swiss Alpine valley, with engineering teardowns and live Sion lobby telemetry.
---

<section class="rtd-hero">
  <div class="rtd-hero-rail">
    <span>SION SECTOR // 46.2331N 7.3606E</span>
    <span>BUILD // rtd-20261206-1e86aaf</span>
  </div>
  <div class="rtd-hero-copy">
    <h1>RUST TO DUST</h1>
    <p>Salvage-grid vehicular and mech combat across a 3 km Swiss Alpine valley around Sion. Twelve contenders drop in by orbital pod inside a shrinking ring, fighting rival pilots and gilded Imperial spectators while bolting salvaged weapons onto live thermal chassis mid-match.</p>
    <div class="rtd-hero-actions">
      <a class="rtd-btn rtd-btn-primary" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/download/rtd-20261206-1e86aaf/RustToDust-win64-rtd-20261206-1e86aaf.zip">DOWNLOAD WIN64 &middot; 145.2 MiB</a>
      <a class="rtd-btn" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/tag/rtd-20261206-1e86aaf">RELEASE NOTES // 1E86AAF</a>
      <a class="rtd-btn" href="https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/download/rtd-20261206-1e86aaf/SHA256SUMS.txt">SHA256SUMS</a>
    </div>
    <p style="margin-top: 0.9rem;">Extract the Win64 archive, run <code>RustToDust.exe</code>, and join <code>rtd.gamecult.org:3076</code> or launch a solo match against bots offline.</p>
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

![Jackal buggy engaging gilded Imperial walkers on the Sion valley floor under a single-draw-call Vulkan HUD](media/hud-hbgpu-sion.webp)

<section class="rtd-panel">

## What the Game Is

*Rust to Dust* drops 12 contenders—solo or in squads—into a shrinking arena ring. Knocked-out pilots can drop back in via mid-match orbital redeployments until the final ring closes; the last contender or squad left standing wins the match. On the ground, you pilot one of 15 chassis spanning wheeled buggies, tracked tanks, VTOL craft, four-legged walkers, and tall bipedal mechs. Around the perimeter orbit three tiers of Imperial spectators—heavy gilded Tourist walkers, agile Patron hunters, and stealthy Exemplar escorts—who stay neutral until provoked. Opening fire near them triggers a lethal hunt under live Imperial Broadcast commentary, while bringing one down drops high-tier Imperial weapons and multi-stage ordnance onto the field.

Every vehicle and mech is simulated as a physical 2D thermal grid:

- **Conductive heat and operating bands:** Firing weapons or pushing a supercharged engine heats the cells under that hardpoint; heat then spreads into neighboring cells and cools through exposed hull edges and active radiators. Each weapon, engine, and radiator peaks across a warm operating plateau: cold idle engines and heavy guns run slightly below peak output until combat warms them up, and sustained fire past the upper threshold drops efficiency to zero, stalling weapons or cutting thrust.
- **Localized armor and module stripping:** Incoming shots hit specific grid cells mapped from the impact point on the hull. Once a cell's armor strips to zero, overflow damage hits the core hull and any hardpoint whose supporting cells are all destroyed goes offline; on bipedal and quadruped walkers, leg armor loss slows movement and turning.
- **Field salvage and multi-stage weapons:** Destroyed hulls and orbital supply drops scatter 9 human salvage modules, 6 Imperial Tourist parts, and procedurally rolled multi-stage weapons—from airburst flak and prism lances to MIRV sub-munition carriers and loitering laser drones. Pull alongside a crate or wreck to bolt salvaged gear straight into an open hardpoint or swap into an intact chassis mid-match.

That combat plays out over a `3,072 m × 3,072 m` Swiss Alpine valley built from swisstopo (Switzerland's national topographic survey) elevation data centered on Sion alongside a `1,536 m × 1,536 m` desert testbed. Artillery craters, blast scorches, and tire tracks deform the ground, alter vehicle and projectile collision, and carry over across rounds until a server reset. Across Sion, `2,319` buildings fracture section by section under heavy fire and collapse when load-bearing walls fail, while `6,500` mapped trees bend in blast wind, char under shell fire, or snap beneath heavy walkers.

</section>

![Sunlight and deep valley shadows across Sion Old Town and the Valère citadel during a skirmish](media/lighting-sdfgi-sion.webp)

![Artillery smoke plumes drifting across the Sion arena behind a Jackal buggy and hostile walkers](media/plume-sion.webp)

## Sections

<div class="rtd-index-grid">
  <a class="rtd-index-card" href="/Architecture/">
    <span class="rtd-index-kicker">01 // ARCHITECTURE</span>
    <span class="rtd-index-title">Subsystem Teardowns</span>
    <span class="rtd-index-desc">Six shipped engineering teardowns: single-draw-call Vulkan HUD, 0.5 m swisstopo terrain and tiled physics, lighting and volumetric plumes, thermal-grid netcode, upright mech walkers, and destructible Sion buildings with mapped valley foliage.</span>
    <span class="rtd-index-cue">ACCESS CHANNEL -&gt;</span>
  </a>
  <a class="rtd-index-card" href="/Lore/">
    <span class="rtd-index-kicker">02 // LORE</span>
    <span class="rtd-index-title">Setting &amp; World Notes</span>
    <span class="rtd-index-desc">Sion valley theater history, factions, and operational field dossiers.</span>
    <span class="rtd-index-cue">ACCESS CHANNEL -&gt;</span>
  </a>
</div>
