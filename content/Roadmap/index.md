---
title: Roadmap
description: Current Rust to Dust v0.7.0 release, upcoming playtest work, longer-term plans, and how development is funded.
---

*Rust to Dust* is a twelve-pilot orbital-drop mech battle royale set in a destructible 3 km slice of Sion, Switzerland, where you strip weapons off smoking wrecks and bolt them onto your machine inside a shrinking ring. Updates ship once features survive live playtests, with no fixed calendar dates. Grab [v0.7.0 on GitHub](https://github.com/GameCult/RustToDust/releases/tag/v0.7.0) or [Itch.io](https://gamecult.itch.io/rtd) to play now, or visit the [front page](/) for live Sion clips and server status.

---

## 1. v0.7.0 // Live Now

Everything below is live in the current Windows download (`v0.7.0`) and on the public Sion server (`rtd.gamecult.org:3076`), building on `v0.6.0`'s mass-scaled mech momentum, low-gear crater climbs, rebuilt Sion valley, contested center drops, and weapon/engine overheat lockouts.

- **Multi-Core Simulation & Batched GPU Rendering:** Bot decision-making, line-of-sight checks, and city raycasts spread across available CPU cores, cutting mid-combat server AI and detection time by nearly 90%. On the client, vehicle parts, trees, terrain patches, combat decals, and collapsing masonry upload to the GPU in single batched transfers, keeping frame pacing steadier during crowded fights and building collapses.
- **Tactical Spectator Brains:** The 56 armed off-world spectators ringing the arena now run tactical planners while piloting under the same heavy chassis momentum and heat rules as contenders. Tourists parade the perimeter and defend themselves with point-defense turrets if provoked; Patrons claim elevated ridges with open sightlines; Exemplars creep toward nearby gunfire and contested drops down concealed streets, waiting in cover until engaged.
- **Imperial Broadcast Camera Drone Swarms:** Over two hundred shared camera drones swarm active fights and tail hot pilots (even fighters hiding behind Sion apartment blocks), marking night alleys with red recording LEDs and downward spotlight cones that everyone in the lobby sees together. Shoot drones down to go dark, at the cost of calling arena-wide broadcast attention, fresh orbital replacement streaks diving straight onto your block, and rising aggression on the same Imperial clearance meter that clears spectators to open fire when you step outside the ring.
- **Bolt-On Cosmetics & Hangar Preview:** Open `CUSTOMIZE RIG` from the main menu to equip paint liveries, weld-on dorsal and shoulder ornaments across all 15 playable chassis, and drop-pod accents on a live 3D turntable. Equipped cosmetics stay with you across mid-match chassis swaps while abandoned hulls revert to stripped salvage. Solo play and self-hosted servers (`--allow-all-cosmetics`) stay open offline.
- **Retrained AI Pilots:** Automated self-play retrained all nine competitive bot playstyles for the current heavy movement, overheat, crater-climb, and center-drop rules.

---

## 2. Next Up // Active Development

- **Live Bifrost Cosmetics Store:** We are connecting the `CUSTOMIZE RIG` loadout and official-server verification already in `v0.7.0` to Bifrost, GameCult's own account platform, so players can unlock multiplayer-visible cosmetics through Itch.io or direct checkout.
- **Trios Squad Play:** Squadmates gain tow-winch pull-outs for teammates trapped in blast craters or ditches, along with shared target pings.
- **Signed Windows Downloads:** Public GitHub Actions release builds are being wired to open-source code signing to clear Windows SmartScreen warnings on fresh installs.

---

## 3. Further Ahead // Planned

- **Industrial Audio Overhaul:** A full sound pass adds heavy footfalls, hydraulic strain under load, cannon echoes carrying across city blocks, collapsing masonry rumble, and sharper overheat alarms.
- **Match History & Scheduled Playtests:** Persistent match history and leaderboards will track past drops, paired with regular public playtest weekends.
- **More Chassis, Weapons & Arenas:** New weight classes and salvageable weapons join the roster alongside additional real-world and frontier maps next to Sion and the Desert Ring (the open-dune proving ground playable in Solo).

---

## 4. How It's Funded

*Rust to Dust* is free to play and released under the MIT license, with its full source code public on [GitHub](https://github.com/GameCult/RustToDust). Running public servers and paying developers still costs money, so GameCult funds ongoing development through optional cosmetic items: the liveries, hull ornaments, and drop-pod accents you can already test locally in `CUSTOMIZE RIG`.

Everything sold is purely visual, with zero armor, weapon, mass, or radar bonuses. Because the game is open source, solo play and self-hosted servers stay unlocked with no DRM. When you purchase a cosmetic through your GameCult account on Bifrost, official servers check your signed account unlock so the other pilots, spectators, and kill-cams in the lobby see what you bolted onto your rig.

When the store opens, it uses ordinary store credit called `CultCoin`: no blockchain, no player trading, no resale markets, and no cash-outs. Every item lists its real-world dollar and euro equivalent right beside its `CultCoin` price (`$1 = 100 CultCoin`), and checkout supports exact-change top-ups (including pay-what-you-want tips on Itch.io) so leftover balances never push you into buying a bigger bundle. If a payment is refunded or charged back, the newest unlocks covering that amount are simply removed from the account.

For the engineering behind the map pipeline, bots, and networking, see [Architecture](/Architecture/).
