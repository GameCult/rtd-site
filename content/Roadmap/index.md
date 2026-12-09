---
title: Roadmap
description: Current Rust to Dust v0.6.0 release, near-term playtest work, and longer-term plans.
---

*Rust to Dust* ships updates once features survive live playtests, with no fixed calendar dates. To play right now, download [v0.6.0](https://github.com/GameCult/rtd-site/releases/tag/v0.6.0) or check the [front page](/) for live Sion clips.

| Stage | Headline Focus | Status |
| :--- | :--- | :--- |
| **v0.6.0** | Heavy mech weight, ditch scramble, Sion rebuild, contested loot & repairs, heat lockouts, smooth drops | **Live Now** |
| **Next Up** | Multi-core match performance, retrained bots, Trios squad play, signed Windows CI builds | **Active Development** |
| **Further Ahead** | Full audio overhaul, match history & leaderboards, new chassis, weapons & arenas | **Planned** |

---

## 1. v0.6.0 — Live Now

Everything below is live in the current Windows download and on the public Sion multiplayer server (`rtd.gamecult.org:3076`, protocol v5).

- **Heavy Mech Momentum & Committed Peeking:** Acceleration, turning, and direction changes scale with hull tonnage so multi-ton walkers and heavy chassis commit to every corner peek while their legs keep pace with the stride. Turret aiming stays responsive, and humans and AI bots pilot under the exact same physics.
- **Physical Ditch Recovery & Sion Trap Cleanup:** Holding `[Space]` with movement engages low-gear hydraulic scramble to lever a stuck chassis out of blast craters, trenches, or low retaining walls at the cost of speed, engine heat, and exposure. A map-wide audit cleared accidental stuck pockets across Sion streets.
- **Sion City Rebuild:** Sidewalks meet building walls cleanly, and hillside building foundations seat flush on steep slopes. Street corners add glass Swiss bus shelters and yellow bus-lane markings alongside furrowed-bark Valais trees and clumped meadow grass. Valley fog blends evenly across buildings, terrain, and foliage, daytime fog leaves floodlight cones off, and blacked-out Old Town alleys run on Imperial corner floodlights at night.
- **Anti-Camping Loot & Field Repairs:** Initial drops focus on light and medium skirmishers; heavy assault hulls and high-tier Imperial weapons arrive inside contested center-ring Patron supply drops. Common heal-over-time patches and rare instant core kits join the match, and swapping hulls stamps real remaining armor onto the dropped chassis.
- **Heat & Overheat Lockouts:** Sustained weapon fire builds heat that locks overheated hardpoints until they cool back down. Overheated engines cut top speed across walkers, wheeled, tracked, and VTOL rigs, with hull steam vents and HUD warnings showing when a machine runs hot.
- **Smooth Drops & Background City Loading:** Unified drop-pod motion and camera tracking smooth out multiplayer descents. City tiles and collision geometry load in the background to cut mid-match stutters.

---

## 2. Next Up — Active Development

Work queued right behind `v0.6.0` targets sustained framerate in crowded matches, squad play, and smoother public playtest updates.

- **Multi-Core Match Performance:** Spreading bot AI, cache-friendly simulation tables, bulk mesh uploads, and rigid-body physics across available CPU cores aims for steadier framerates on high-refresh monitors during crowded firefights.
- **Retrained Bots & Trios Squad Play:** AI pilots are training on `v0.6.0` heavy-chassis momentum, heat lockouts, ditch scramble, and contested center drops. Trios squads gain tow-winch pull-outs for stuck teammates and shared target pings.
- **Signed Public Builds:** Moving Windows release builds into public GitHub Actions with open-source code signing removes unsigned-download warnings and opens the door to clean auto-updates.

---

## 3. Further Ahead — Planned

Longer-term milestones moving *Rust to Dust* toward wider public playtests.

- **Industrial Audio Overhaul:** Heavy footfalls, hydraulic strain under load, cannon echoes carrying across city blocks, collapsing masonry rumble, and sharper overheat warning alarms.
- **Match History & Public Playtests:** Persistent match history, leaderboards, and scheduled public playtest weekends.
- **Expanded Chassis, Ordnance & Arenas:** New weight classes and modular salvage weapons join the roster alongside additional real-world and frontier arenas next to Sion and the Desert Ring.

For the engineering behind the map pipeline, bots, and networking, see [Architecture](/Architecture/).
