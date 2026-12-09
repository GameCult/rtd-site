---
title: Roadmap
description: Current Rust to Dust v0.7.0 release, upcoming playtest work, longer-term plans, and how development is funded.
---

*Rust to Dust* ships updates once features survive live playtests, with no fixed calendar dates. Grab the [v0.7.0 download on GitHub](https://github.com/GameCult/RustToDust/releases/tag/v0.7.0) or [Itch.io](https://gamecult.itch.io/rtd) to play now, or check the [front page](/) for live Sion clips and server status.

| Stage | Focus | Status |
| :--- | :--- | :--- |
| **v0.7.0** | Multi-core match performance, tactical spectator ambush brains, camera drone swarms, hangar cosmetics preview, retrained AI pilots | **Live Now** |
| **Next Up** | Live Bifrost cosmetics store, Trios squad play, signed Windows downloads | **Active Development** |
| **Further Ahead** | Industrial audio overhaul, match history, new chassis, weapons, and arenas | **Planned** |

---

## 1. v0.7.0 — Live Now

Everything below is live in the current Windows download (`v0.7.0`) and on the public Sion server (`rtd.gamecult.org:3076`), building on `v0.6.0`'s heavy mech momentum, ditch scramble, rebuilt Sion valley, contested center drops, and thermal lockouts.

- **Multi-Core Match Performance & Bulk GPU Rendering:** Bot AI, line-of-sight detection, and city raycasts now run across available CPU cores with cache-friendly grid layouts, cutting mid-combat server AI and detection time by nearly 90%. Client vehicle, foliage, terrain, decal, and breach renderers now upload GPU buffers in single bulk calls per bucket.
- **Tactical Spectator Brains:** The 56 neutral perimeter walkers now run tiered tactical planners under the same heavy chassis physics and weapon heat rules as contenders. Tourists parade the perimeter and defend themselves with point-defense turrets when provoked; Patrons claim elevated ridges with real sightlines; Exemplars stalk nearby gunfire and contested drops down concealed streets until engaged.
- **Imperial Broadcast Camera Drone Swarms:** Over two hundred server-authoritative camera drones swarm active fights and tail promising pilots—including fighters hidden behind Sion apartment blocks—lighting up night alleys with red recording LEDs and downward spotlight cones. You can shoot drones down to go dark, at the cost of calling global Broadcast attention, fresh orbital replacement streaks diving onto your block, and rising Imperial clearance aggro on the same meter as stepping outside the ring.
- **Bolt-On Cosmetics & Hangar Preview:** Open `CUSTOMIZE RIG` from the main menu to preview paint liveries, weld-on dorsal and shoulder ornaments across all 15 chassis, and drop-pod accents on a live 3D turntable. Cosmetics carry across mid-match chassis swaps while abandoned wrecks revert to stripped salvage, and solo matches plus self-hosted servers (`--allow-all-cosmetics`) stay open offline.
- **Retrained AI Pilots:** All nine competitive AI archetypes now run updated presets evolved on `v0.6.0`'s heavy chassis momentum, thermal lockouts, ditch scramble, and contested center drops.

---

## 2. Next Up — Active Development

- **Live Bifrost Cosmetics Store:** Connecting the `CUSTOMIZE RIG` loadout and offline server verification already in `v0.7.0` to GameCult's Bifrost account ledger so players can unlock multiplayer-verified cosmetics through Itch.io or direct checkout.
- **Trios Squad Play:** Squadmates gain tow-winch pull-outs for stuck teammates and shared target pings.
- **Signed Windows Downloads:** Open-source code signing through public GitHub Actions builds to clear SmartScreen warnings on fresh downloads.

---

## 3. Further Ahead — Planned

- **Industrial Audio Overhaul:** A full sound pass adds heavy footfalls, hydraulic strain under load, cannon echoes carrying across city blocks, collapsing masonry rumble, and sharper overheat alarms.
- **Match History & Scheduled Playtests:** Persistent match history, leaderboards, and regular public playtest weekends.
- **More Chassis, Weapons & Arenas:** New weight classes and salvageable weapons join the roster alongside additional real-world and frontier maps next to Sion and the Desert Ring (both playable in Solo).

---

## 4. How It's Funded

*Rust to Dust* is free to play and released under the MIT license, with its full source code public on [GitHub](https://github.com/GameCult/RustToDust). Running public servers and paying developers still costs money, so GameCult funds ongoing development through optional cosmetic items—paint liveries, weld-on hull ornaments, and drop-pod accents—that you can already preview locally in the `CUSTOMIZE RIG` menu.

Everything sold is purely visual. Cosmetics add no armor, weapon stats, mass changes, or radar effects. Because the game is open source, solo play and self-hosted servers stay unlocked with no DRM; when you buy an item through a GameCult account, official servers verify your unlock cryptographically so the other pilots, spectators, and kill-cams in the lobby see it too.

When the store opens through Bifrost, it will run on four fixed rules:

- **Direct 1:1 pricing:** Items show their real-world dollar and euro equivalents right next to their credit price (`$1 = 100 CultCoin`).
- **Exact-change checkout:** You can top up the exact amount an item costs—including pay-what-you-want tips on Itch.io—so leftover change never pushes you into buying a bigger bundle.
- **Closed-loop only:** Credits stay bound to your account for GameCult cosmetics, with no player trading, resale markets, or cash-outs.
- **Clean refund handling:** If a payment is refunded or charged back, the newest unlocks covering that amount are revoked and your server token re-issues automatically.

For the engineering behind the map pipeline, bots, and networking, see [Architecture](/Architecture/).
