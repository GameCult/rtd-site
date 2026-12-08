---
title: Roadmap
description: Upcoming Rust to Dust releases, near-term playtest features, and longer-term plans.
---

*Rust to Dust* ships updates when features survive live playtests rather than on calendar promises. To play right now, download [Release #5](https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/tag/rtd-20261208-29d53b2) or check the [front page](/) for gameplay clips.

| Stage | Headline Focus | Status |
| :--- | :--- | :--- |
| **Release #6** | Sion city rebuild, contested loot & field repairs, heat system, smooth drops & streaming | **In Final Testing** |
| **Next Up** | Heavy mech momentum, physical ditch recovery, full-match performance, Trios squad play | **Active Development** |
| **Further Ahead** | Full audio overhaul, native menus & match history, new chassis, weapons & arenas | **Planned** |

---

## 1. Release #6 — In Final Testing

These upgrades are built and going through final verification for the next Windows build and multiplayer server update.

- **Sion City Rebuild:** Sidewalks now meet building walls cleanly without snag trenches, hillsides seat flush on steep slopes, and the city gains tempered-glass Swiss bus shelters, street markings, furrowed-bark Valais trees, and clumped meadow grass. Valley fog blends evenly across terrain, trees, and grass, daytime fog no longer triggers glowing floodlight cones, and blacked-out Old Town alleys run on Imperial corner floodlights at night.
- **Anti-Camping Loot & Field Repairs:** Outer-rim drop loot focuses on light and medium skirmishers, while heavy assault hulls and high-tier Imperial weapons arrive inside contested center-ring Patron supply drops. Two repair pickups join the pool—common slow heal-over-time patches and rare instant core kits that also cool the hull—while chassis swaps can no longer be cycled to farm free armor.
- **Heat & Overheat Lockouts:** Sustained weapon fire now builds punishing heat that locks hot hardpoints until they cool back down. Overheated engines cut top speed across walkers, wheeled, tracked, and VTOL rigs, with cockpit steam vents and HUD warnings telegraphing when a machine is running hot.
- **Smooth Drops & Hitch-Free Streaming:** Unified drop-pod motion and camera tracking eliminate multiplayer descent jitter. City tiles and physics geometry now load in the background to cut mid-match stutters.

<div class="rtd-reel-grid">
  <figure class="rtd-reel-card">
    <div class="rtd-reel-media">
      <video autoplay loop muted playsinline poster="/media/reel-sion-night-sweep-poster.webp">
        <source src="/media/reel-sion-night-sweep.webm" type="video/webm" />
      </video>
    </div>
    <figcaption class="rtd-reel-bar">
      <span class="rtd-reel-kicker">NIGHT FLOODLIGHTS</span>
      <p class="rtd-reel-line">Blacked-out Old Town alleys swept by harsh Imperial corner floodlights.</p>
    </figcaption>
  </figure>

  <figure class="rtd-reel-card">
    <div class="rtd-reel-media">
      <img src="/media/sion-oldtown-valais-trees.webp" alt="Sion Old Town plaster facades, Cathédrale spire, olive Valais trees, and terraced Alpine hillsides" loading="lazy" />
    </div>
    <figcaption class="rtd-reel-bar">
      <span class="rtd-reel-kicker">REAL ALPINE VALLEY</span>
      <p class="rtd-reel-line">Steep vineyard hillsides and Sion rooftops built straight from real Swiss survey data.</p>
    </figcaption>
  </figure>

  <figure class="rtd-reel-card">
    <div class="rtd-reel-media">
      <img src="/media/sion-chandoline-overcast-fog.webp" alt="Pont de Chandoline cable-stayed pylons emerging from live overcast Valais valley fog over meadow grass" loading="lazy" />
    </div>
    <figcaption class="rtd-reel-bar">
      <span class="rtd-reel-kicker">LIVE SION WEATHER</span>
      <p class="rtd-reel-line">Use live Alpine valley fog and passing storms to flank heavier walkers unseen.</p>
    </figcaption>
  </figure>

  <figure class="rtd-reel-card">
    <div class="rtd-reel-media">
      <img src="/media/sion-postauto-shelter-zigzag.webp" alt="Sunlit Swiss glass bus shelter, yellow bus lane markings, and Sion apartment block" loading="lazy" />
    </div>
    <figcaption class="rtd-reel-bar">
      <span class="rtd-reel-kicker">STREET-LEVEL AMBUSH</span>
      <p class="rtd-reel-line">Duck behind Swiss glass bus shelters, or shatter them mid-ambush.</p>
    </figcaption>
  </figure>
</div>

---

## 2. Next Up — Active Development

Work queued right behind Release #6 targets how heavy machines feel to pilot and how full matches hold up under fire.

- **Heavy Mech Momentum & Committed Peeking:** Acceleration, turning, and direction changes will scale with hull tonnage so multi-ton walkers and heavy chassis can no longer jiggle back and forth around corners faster than their legs can stride. Turret aiming stays sharp, and humans and AI bots pilot under the exact same physics.
- **Physical Ditch Recovery & Stuck-Spot Cleanup:** Engaging low-gear scramble slowly levers a stuck mech out of blast craters and trenches or over low retaining walls at the cost of speed, heat, and exposure. Alongside it, an automated geometry audit clears accidental stuck pockets across Sion.
- **High-Framerate Full Matches:** Spreading bot thinking, mesh uploads, and rigid-body physics across available CPU cores keeps framerates steady on high-refresh monitors during crowded firefights.
- **Trios Squad Play & Retrained Bots:** Squadmates gain tow-winch pull-outs for stuck teammates and target pings, while AI pilots go through a fresh training cycle so they master heavy-chassis momentum, heat lockouts, and contested center drops.

---

## 3. Further Ahead — Planned

Longer-term milestones moving *Rust to Dust* toward wider public playtests.

- **Industrial Audio Overhaul:** Heavy footfalls, hydraulic strain under load, cannon echoes carrying across city blocks, collapsing masonry rumble, and sharper cockpit thermal alarms.
- **Native Menus, Match History & Public Playtests:** Temporary overlay screens give way to native menus, persistent match history and leaderboards, and scheduled public playtest weekends.
- **Expanded Chassis, Ordnance & Arenas:** New weight classes and modular salvage weapons join the roster alongside additional real-world and frontier arenas next to Sion and the Desert Proving Ground.

For the engineering behind the map pipeline, bots, and networking, see [Architecture](/Architecture/).
