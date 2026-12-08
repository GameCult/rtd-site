---
title: Roadmap
description: What is in build for Release #6, queued next for playtests, and planned on the road ahead for Rust to Dust.
---

What is built and being verified for the next drop, what comes right after it, and where the game is heading. For what you can download and play right now, grab [Release #5](https://eureka.gamecult.org/forge/GameCult/RustToDust/releases/tag/rtd-20261208-29d53b2) on the [front page](/). No fabricated release dates here—milestones graduate from this page when they pass live playtests.

| Horizon | Focus | Status |
| :--- | :--- | :--- |
| **Next Up (Release #6)** | Sion city overhaul, anti-camping BR loot & field repairs, live heat layer, smooth orbital drops, frame-hitch fixes | **In Build & Verification** |
| **Queued Next** | Heavy mech weight & committed peeking, physical ditch scramble & map trap sweep, multi-core sim throughput, Trios squad tow | **Designed & In Flight** |
| **Longer Horizon** | Full industrial soundscape pass, native menu & match-history flow, expanded chassis/ordnance & arena rotation | **Planned** |

---

## 1. Next Up — Release #6 (In Build)

Everything in this milestone is built or in final verification for the next Win64 download and multiplayer server update.

- **Sion City Three-Track Overhaul:** Continuous paved aprons closing sidewalk-to-building ditches, tempered-glass Swiss bus shelters and street markings, late-summer Valais trees with furrowed bark and clumped meadows, live valley fog shared across terrain, trees, and grass, flush hillside foundations, and abandoned-city Old Town night floodlights.
- **Anti-Camping Loot & Field Repairs:** Drop-in rim loot shifts to light and medium skirmishers, while heavy assault hulls and high-tier Imperial weapons arrive in contested center-ring Patron waves. Adds two field-repair drops—common slow heal-over-time patches and rare instant core kits that also drop hull temperature—and closes chassis-swap armor farming.
- **Live Thermal Combat:** Weapon fire builds real heat with a cooldown lockout window once pushed over limit, overheated engines cut top speed across walkers, wheeled, tracked, and VTOL rigs, and live steam vents plus HUD heat warnings telegraph when a mech is running hot.
- **Smoother Orbital Drops & Frame Pacing:** Unified drop-pod motion and camera tracking eliminate multiplayer descent jitter, daytime fog stops triggering glowing floodlight cones, and background city streaming plus collision prewarming smooth out mid-match hitches.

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

## 2. Queued Next — Near-Term Playtest Milestones

- **Heavy Mech Weight & Committed Peeking:** Mass-scaled acceleration, yaw inertia, and direction-reversal hysteresis so multi-ton walkers and heavy hulls move with real weight and corner peeking requires commitment. Turret aiming stays crisp, and humans and AI bots pilot under the exact same physics.
- **Physical Ditch Recovery & Sion Trap Sweep:** Holding low-gear scramble slowly levers a wedged mech out of blast craters, trenches, and retaining walls at the cost of speed, heat, and exposure—paired with an automated map audit removing accidental soft-lock pockets across Sion.
- **Multi-Core Sim & Data-Oriented Hot Paths:** Parallel bot decision passes, contiguous grid and contact tables, batched mesh buffer uploads, and multi-threaded rigid-body stepping for steadier high-refresh performance in full matches.
- **Trios Squad Play & Re-Evolved Bots:** Squadmate tow-winch pull-outs for wedged teammates, squad target pings, and a fresh autonomous bot training cycle against heavy chassis inertia, live thermal lockouts, and contested center drops.

---

## 3. Longer Horizon — Road to Public Playtests

- **Industrial Soundscape Overhaul:** Grounded hydraulic strain, heavy footfalls, distance-attenuated urban cannon echoes, collapsing-masonry rumble, and cockpit thermal alarms.
- **Native Menu, Lobby & Match History Flow:** Replacing temporary overlay menus with crisp native UI, persistent match-history and leaderboard views, and scheduled public playtest weekends.
- **Expanded Chassis, Ordnance & Arenas:** Additional weight classes and modular salvage weapons alongside new real-world and frontier arenas joining Sion and the Desert Proving Ground.

Want the engineering details behind the map pipeline, bot league, and networking? Dive into [Architecture](/Architecture/).
