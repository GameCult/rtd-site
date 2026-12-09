---
title: Roadmap
description: Current Rust to Dust v0.6.0 release, near-term playtest work, and longer-term plans.
---

*Rust to Dust* ships updates once features survive live playtests, with no fixed calendar dates. Download [v0.6.0](https://github.com/GameCult/rtd-site/releases/tag/v0.6.0) to play now (full change list in the release notes), or check the [front page](/) for live Sion clips.

| Stage | Focus | Status |
| :--- | :--- | :--- |
| **v0.6.0** | Heavy mech weight, ditch scramble, rebuilt Sion valley, contested center drops, heat lockouts | **Live Now** |
| **Next Up** | Multi-core match performance, retrained AI pilots, Trios squad play, signed Windows downloads | **Active Development** |
| **Further Ahead** | Industrial audio overhaul, match history, new chassis, weapons, and arenas | **Planned** |

---

## 1. v0.6.0 — Live Now

Everything below is live in the current Windows download and on the public Sion server (`rtd.gamecult.org:3076`).

- **Heavy Mech Momentum:** Acceleration, turning, and direction reversals scale with hull tonnage, so multi-ton walkers and heavy vehicles have to commit to every corner peek. Turret aiming stays responsive, and humans and AI bots pilot under the exact same physics.
- **Hydraulic Ditch Scramble:** Hold `[Space]` while moving to engage low-gear hydraulic scramble and lever a stuck hull out of blast craters or trenches, trading speed and engine heat while leaving yourself exposed.
- **Rebuilt Sion Valley:** Fight across steep Swiss Alpine streets lined with glass bus shelters, yellow bus lanes, furrowed-bark Valais trees, and clumped meadow grass. Real-time Sion weather shifts visibility through valley fog and storms, while blacked-out Old Town alleys run on Imperial corner floodlights at night.
- **Contested Center Drops & Field Repairs:** Outer-rim drops gear you up in light and medium skirmishers; heavy assault hulls and high-tier Imperial weapons fall inside contested center-ring sponsored Patron drops. Pick up common heal-over-time patches or rare instant core kits mid-fight, and swap into fresh chassis drops while damaged hulls carry their true remaining armor.
- **Thermal Management & Overheat Lockouts:** Sustained weapon fire builds heat that locks overheated hardpoints until they cool down. Overheated engines cut top speed across walkers, wheeled, tracked, and VTOL rigs, blowing hull steam vents and HUD warnings when a machine runs hot.
- **Background City Streaming:** Drop-pod descents track smoothly across multiplayer lobbies, while Sion city blocks and collision geometry load in the background to keep mid-match frame pacing steady.

---

## 2. Next Up — Active Development

- **Multi-Core Match Performance:** Spreading bot AI, rigid-body physics, and city streaming across available CPU cores for steadier framerates on high-refresh monitors during crowded firefights.
- **Retrained AI Pilots:** Bots are going through a fresh training cycle on `v0.6.0` heavy-chassis momentum, heat lockouts, ditch scramble, and contested center drops.
- **Trios Squad Play:** Squadmates gain tow-winch pull-outs for stuck teammates and shared target pings.
- **Signed Windows Downloads:** Moving Windows builds into public GitHub Actions with open-source code signing removes unsigned-download warnings and makes automatic updates practical.

---

## 3. Further Ahead — Planned

- **Industrial Audio Overhaul:** A full sound pass adds heavy footfalls, hydraulic strain under load, cannon echoes carrying across city blocks, collapsing masonry rumble, and sharper overheat alarms.
- **Match History & Scheduled Playtests:** Persistent match history, leaderboards, and regular public playtest weekends.
- **More Chassis, Weapons & Arenas:** New weight classes and salvageable weapons join the roster alongside additional real-world and frontier maps next to Sion and the playable Desert Ring.

For the engineering behind the map pipeline, bots, and networking, see [Architecture](/Architecture/).
