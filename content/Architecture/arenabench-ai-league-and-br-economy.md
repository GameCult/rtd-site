---
title: Self-Evolving ArenaBench AI League & BR Loot Economy
description: 9-slot Utility, GOAP, and BehaviorTree champion league trained across 50+ promotions with UCB1 fairness and sigma reheat, alongside escalating battle-royale loot waves, field repair beacons, and ratio-monotonic armor swaps.
---

This page documents two systems that shape match pacing in *Rust to Dust*: the autonomous `RustToDust.ArenaBench` AI league that trains Solo and lobby-backfill bots across Desert and Sion, and the `ProtocolVersion 5` battle-royale loot, field-repair, and armor-swap rules that pull contenders toward contested mid-map fights.

## 1. Nine-Slot Self-Evolving AI League (`Utility`, `GOAP`, `BehaviorTree`)

`EvolutionEngine` maintains a curated `9`-slot champion roster pairing three decision architectures (`Utility`, `GOAP`, `BehaviorTree`) with the three tactical archetypes that fit each architecture best—avoiding redundant combinations across all `15` possible pairs so training compute stays focused on distinct playstyles. Every bot reads the same fog-of-war `BotObservation` and shares a tactical helper layer:

- **Per-group thermal weapon cycling:** Bots emit a `FireGroupMask` byte matching human `G1..G6` weapon groups, holding hot guns below thermal stall while keeping cool secondary barrels firing.
- **2-iteration pitched ballistic lead & ordnance CPA dodge:** Aim solvers iterate projectile time-of-flight across sloped Sion elevations, while evasion checks closest-point-of-approach (CPA) against incoming shells, rockets, and shrinking ring boundaries.
- **Sion urban cover peeking:** Bots break line of sight around intact building corners to vent heat, then peek back out once thermal margin recovers.

### Evolvable Bot Parameters

Evolution mutates clamped numeric strategy configs rather than hand-editing logic:

- **`Utility` bots** mutate continuous scoring weights and thresholds: preferred combat range ratio, thermal hold and resume ratios, salvage and chassis-upgrade desire weights, ordnance-dodge weight, ring panic buffer, focus-fire bonus, action hysteresis, and aggressive-push HP threshold.
- **`GOAP` bots** mutate replan cadence (`ReplanIntervalSec`, `PlanHorizon`), thermal venting threshold, chassis-upgrade thresholds, flank angle bias, ring margin, preferred range, and per-action planner costs (ring escape, scavenge, flank, cover vent, assault).
- **`BehaviorTree` bots** mutate branch gates and timings: ring escape margin, dodge threat radius, thermal pause and resume ratios, cover-break HP ratio, flank cosine threshold, engagement range ratio, peek commit duration, patrol sweep radius, and a line-of-sight flank-peek toggle.

### Champion Roster (50+ Promoted Generations)

Candidates graduate into `PromotedPresets.cs` only after beating their slot incumbent on held-out mirrored `Eval` fixtures across both **Solo FFA** and **4×3 Trios** matches (`EvalMirrors = 3`, OpenSkill `Weng-Lin` conservative lift `>= 0.5`, per-tick CPU ceiling `<= 0.25 ms`). Mirrored fixtures pair candidate and incumbent across identical unseen map seeds and swapped spawn slots so map-seed luck cancels out. Because OpenSkill's `Conservative Score` (`mu - 3 * sigma`) penalizes rating uncertainty, a steadier bot with lower `sigma` can outscore a higher-Elo bot with wider variance (for example, `goap__salvage_scavenger_e057` at `1664.4` Elo / `17.53` vs. `bt__flank_ambush_e050` at `1804.0` Elo / `17.44`):

| Slot Key | Champion | Elo | Conservative Score |
| :--- | :--- | ---: | ---: |
| `behavior_tree__flank_ambush` | `bt__flank_ambush_e050` | `1804.0` | `17.44` |
| `goap__salvage_scavenger` | `goap__salvage_scavenger_e057` | `1664.4` | `17.53` |
| `behavior_tree__zone_controller` | `bt__zone_controller_e022` | `1590.9` | `12.94` |
| `utility__zone_controller` | `utility__zone_controller_e002` | `1582.6` | `14.42` |
| `behavior_tree__kite_sniper` | `bt__kite_sniper_e054` | `1517.3` | `12.08` |
| `utility__kite_sniper` | `utility__kite_sniper_e046` | `1475.1` | `11.57` |
| `goap__thermal_brawler` | `goap__thermal_brawler_e101` | `1439.1` | `10.94` |
| `goap__flank_ambush` | `goap__flank_ambush_e018` | `1243.7` | `6.99` |
| `utility__thermal_brawler` | `utility__thermal_brawler` *(unpromoted baseline)* | `1200.0` | `0.00` |

### UCB1 Fairness Floor & Diagonal-Sigma Reheat

Pure greedy bandits starve slower-converging slots, while naive step-size decay traps promising policies in local minima. `EvolutionEngine.SelectNextSlot` and `ComputeNextDistribution` prevent both failure modes:

```mermaid
flowchart LR
  CS["1. Cold-Start Pass (0 Evals / 0 History)"] --> FF["2. Starvation Floor (share < 0.60 avg OR lag >= 6 batches)"]
  FF --> UCB["3. UCB1 Bandit (Catch-Up Upside + Win/Promo Rate + Exploration)"]
  UCB --> DEV["Dev Batch (4 Candidates x 2 Mirrors)"]
  DEV -->|"Dev Lift > 0"| EVAL["Held-Out Eval Gate (3 Mirrors, Lift >= 0.5, CPU <= 0.25 ms)"]
  EVAL -->|"Promoted"| PROM["Update Champion + Floor Sigma >= 0.14"]
  EVAL -->|"Rejected x4 or Mean Sigma < 0.08"| REHEAT["Reheat DiagSigma -> 0.24"]
```

- **Starvation floor & UCB1 scoring:** Before scoring slots with UCB1 (`c = 0.90`), the scheduler checks whether any slot has fallen below `MinSlotShareRatio = 0.60` of the average batch count or lags the busiest slot by `MaxSlotBatchLag = 6` batches; any starved slot is selected immediately. Otherwise UCB1 balances Elo catch-up upside (room to close the gap to the top slot), recent promotion and dev-win rates, exploration bonus, and a mild penalty against re-picking the same slot after consecutive rejections.
- **Sigma reheat:** Parameter mutation uses per-dimension diagonal standard deviations clamped to `[0.04, 0.32]` (default `0.18`). After `ReheatRejectInterval = 4` consecutive rejections—or whenever mean sigma collapses below `0.08`—the engine reheats sigma back up to `ReheatSigmaFloor = 0.24`. Freshly promoted champions keep a post-promotion floor of `0.14` so evolution continues exploring around the new peak.

## 2. Anti-Camping Battle Royale Loot Economy

Early playtests showed edge camping whenever players found heavy siege armor at match start. Under `ProtocolVersion 5`, flat spawns are replaced by an escalating schedule driven by timed **Patron waves**—orbital supply drops launched by the match's gilded Imperial Patrons onto contested central zones and announced globally over Imperial Broadcast so surviving squads converge on them:

| Wave | Match Time | Chassis Pool | Ordnance & Modules | Field Repairs | Respawns |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Wave 0** (Initial) | `0 s` | Light / Medium (`Hornet`, `Ferret`, `Kestrel`, `Mule`, `Raptor`, `Spectre`) | `20` Tier-0 modules | `8 × SlowPatch` (`0` `InstantCoreKit`) | Open |
| **Wave 1** (Contested Patron) | `85 s` | `Condor`, `Manticore`, `Ironclad` | `5` mid-tier guns, high-output engines & Imperial parts | `1 × InstantCoreKit`, `1 × SlowPatch` | Open |
| **Wave 2** (Contested Patron) | `165 s` | `Breaker`, `Mammoth`, `Paladin` | `5` heavy weapons, Imperial point-defense & gilded cooling/cores | `2 × InstantCoreKit` | Final Wave (`MaxRespawnWave = 2`) |
| **Wave 3** (Contested Patron) | `245 s` | `Bastion`, `Anvil` | `4` apex weapons, gilded lance & gilded armor plating | `2 × InstantCoreKit` | Closed (ring radius `<= 580 m` Sion / `<= 260 m` Desert) |

Wave 0 puts light skirmishers and slow field patches across the valley so contenders start mobile without handing out siege hulls on the rim. Heavy mechs, gilded Imperial gear, and instant core kits arrive strictly inside contested mid-match Patron drops.

## 3. Field Repair Beacons & Ratio-Monotonic Armor Swaps

Field recovery splits into two glowing, color-coded beacon tiers:

- **`SlowPatch` (emerald beacon):** Applies a `10.0 s` proportional heal-over-time restoring `30%` of max core HP and `40%` of per-cell armor. Common across Wave 0 and Wave 1, it patches up attrited rigs between skirmishes without canceling focused burst fire.
- **`InstantCoreKit` (aqua-mint beacon):** Drops strictly in contested Waves 1–3. It immediately restores `45%` of max core HP, `60%` of per-cell armor, and vents `25°C` of hull heat, letting the squad that wins a contested drop pivot directly into the next fight.

### Closing Swap-Heal & Cargo-Equip Armor Farms

Earlier builds allowed two free-repair exploits: unbolting and re-bolting armor modules to top off stripped grid cells, or ping-ponging between wrecked chassis on the ground to regenerate armor. `ChassisGrid` now enforces per-cell **armor ratio monotonicity** across module edits and damaged swaps:

1. **Module equip, unmount, and cargo swap:** For every active cell `(x, y)` with pre-operation armor ratio `preRatio = prevArmor[x, y] / prevMaxArmor[x, y]`, the post-operation armor stays clamped to `Armor[x, y] <= min(preRatio * newMaxArmor[x, y], newMaxArmor[x, y])` (equivalently `Armor[x, y] / newMaxArmor[x, y] <= preRatio`). Unbolting and re-bolting plating moves capacity without conjuring armor points.
2. **Chassis swaps & salvaged wrecks:** Ground chassis drops carry an explicit armor ratio (`1.0` for fresh factory pods, `0.45` for knocked-out wrecks, replicated over `ProtocolVersion 5` as a quantized 1-byte ratio). Swapping into an untouched `1.0` factory pod grants full armor on that fresh hull, while vacating a damaged rig stamps its true remaining armor ratio onto the dropped chassis left behind—preventing players from bouncing between damaged hulls or wrecks to gain armor.

See [Thermal Grid Chassis, Ballistics & Netcode](thermal-grid-ballistics-netcode.md) for the underlying 2D heat conduction solver, `OrdnanceGraph` validator, and `CultNet` `1,152 B` UDP snapshot pipeline.
