---
title: Self-Evolving ArenaBench AI League & BR Loot Economy
description: 9-slot Utility, GOAP, and BehaviorTree champion league trained across 50+ promotions with UCB1 fairness and sigma reheat, paired with Cut 12b-3a anti-camping BR loot waves, SlowPatch and InstantCoreKit field repairs, and ratio-monotonic armor invariants.
---

Offline Solo matches and live lobby backfill slots run evolved tactical bots trained inside `RustToDust.ArenaBench`, a deterministic multi-threaded league harness that plays complete Battle Royale matches on both Desert and Sion. Pairing that autonomous league with an escalating Battle Royale loot and repair economy (`Cut 12b-3a`, `ProtocolVersion 5`) keeps matches moving toward contested mid-map fights while closing armor-swap exploits structurally.

## 1. Nine-Slot Self-Evolving AI League (`Utility`, `GOAP`, `BehaviorTree`)

`EvolutionEngine` maintains a `9`-slot champion roster pairing three distinct decision architectures (`Utility`, `GOAP`, `BehaviorTree`) with tactical strategy archetypes (`FlankAmbush`, `KiteSniper`, `ZoneController`, `SalvageScavenger`, `ThermalBrawler`). Every bot consumes the exact same fog-of-war `BotObservation` and shares a common tactical substrate:

- **Per-group thermal weapon cycling:** Bots emit a `FireGroupMask` byte matching human `G1..G6` weapon groups, holding hot guns below thermal stall while keeping cool secondary barrels firing.
- **2-iteration pitched ballistic lead & ordnance CPA dodge:** Aim solvers iterate projectile time-of-flight across sloped Sion elevations, while evasion checks closest-point-of-approach (CPA) against incoming shells, rockets, and shrinking ring boundaries.
- **Sion urban cover peeking:** Bots break line of sight around intact building corners to vent heat, then peek back out once thermal margin recovers.

### Champion Roster (50+ Promoted Generations)

Champions graduate into `PromotedPresets.cs` only after beating their slot incumbent on held-out `Eval` mirrors across both **Solo FFA** and **4×3 Trios** fixtures (`EvalMirrors = 3`, OpenSkill `Weng-Lin` conservative lift `>= 0.5`, strict per-tick CPU ceiling `<= 0.25 ms`):

| Slot Key | Promoted Champion | Elo | Conservative Score |
| :--- | :--- | ---: | ---: |
| `behavior_tree__flank_ambush` | `bt__flank_ambush_e050` | `1804.0` | `17.44` |
| `goap__salvage_scavenger` | `goap__salvage_scavenger_e057` | `1664.4` | `17.53` |
| `behavior_tree__zone_controller` | `bt__zone_controller_e022` | `1590.9` | `12.94` |
| `utility__zone_controller` | `utility__zone_controller_e002` | `1582.6` | `14.42` |
| `behavior_tree__kite_sniper` | `bt__kite_sniper_e054` | `1517.3` | `12.08` |
| `utility__kite_sniper` | `utility__kite_sniper_e046` | `1475.1` | `11.57` |
| `goap__thermal_brawler` | `goap__thermal_brawler_e101` | `1439.1` | `10.94` |
| `goap__flank_ambush` | `goap__flank_ambush_e018` | `1243.7` | `6.99` |
| `utility__thermal_brawler` | `utility__thermal_brawler` | `1200.0` | `0.00` |

### UCB1 Fairness Floor & Diagonal-Sigma Reheat

Pure greedy bandits starve slower-converging slots, while naive step-size decay traps promising policies in local minima. `EvolutionEngine.SelectNextSlot` and `ComputeNextDistribution` prevent both failure modes:

```mermaid
flowchart LR
  CS["1. Cold-Start Pass (0 Evals / 0 History)"] --> FF["2. Starvation Floor (share < 0.60 avg OR lag >= 6 batches)"]
  FF --> UCB["3. UCB1 Bandit (Elo Upside + Promo/Dev Yield + Exploration - Repeat Damping)"]
  UCB --> DEV["Dev Batch (4 Candidates x 2 Mirrors)"]
  DEV -->|"Dev Lift > 0"| EVAL["Held-Out Eval Gate (3 Mirrors, Lift >= 0.5, CPU <= 0.25 ms)"]
  EVAL -->|"Promoted"| PROM["Update Champion + Floor Sigma >= 0.14"]
  EVAL -->|"Rejected x4 or Mean Sigma < 0.08"| REHEAT["Reheat DiagSigma -> 0.24"]
```

- **Starvation floor:** Before scoring slots with UCB1 (`c = 0.90`), the scheduler checks whether any slot has fallen below `MinSlotShareRatio = 0.60` of the average batch count or lags the busiest slot by `MaxSlotBatchLag = 6` batches. Any starved slot is selected immediately.
- **Sigma reheat:** Parameter mutation uses per-dimension diagonal standard deviations clamped to `[0.04, 0.32]` (default `0.18`). After `ReheatRejectInterval = 4` consecutive rejections—or whenever mean sigma collapses below `0.08`—the engine reheats sigma back up to `ReheatSigmaFloor = 0.24`. Freshly promoted champions keep a post-promotion floor of `0.14` so evolution continues exploring around the new peak.

## 2. Anti-Camping Battle Royale Loot Economy (`Cut 12b-3a`)

Early playtests showed two degenerate pacing patterns: camping edge spawns after finding a heavy hull at match start, and ping-ponging between wrecked chassis on the ground to regenerate armor for free. `Cut 12b-3a` replaces flat spawns with an escalating wave economy synced under `ProtocolVersion 5`:

| Wave | Match Time | Chassis Pool | Ordnance & Modules | Field Repairs | Respawns |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Wave 0** (Initial) | `0 s` | Light / Medium (`Hornet`, `Ferret`, `Kestrel`, `Mule`, `Raptor`, `Spectre`) | `20` Tier-0 modules | `8 × SlowPatch` (`0` `InstantCoreKit`) | Open |
| **Wave 1** (Contested Patron) | `85 s` | `Condor`, `Manticore`, `Ironclad` | `5` Mk-II / `Recoilless` / `TurboCore` / Imperial | `1 × InstantCoreKit`, `1 × SlowPatch` | Open |
| **Wave 2** (Contested Patron) | `165 s` | `Breaker`, `Mammoth`, `Paladin` | `5` Mk-III / `ImperialAegisPd` / `GoldRadiator` / `NobleCore` | `2 × InstantCoreKit` | Final Wave (`MaxRespawnWave = 2`) |
| **Wave 3** (Contested Patron) | `245 s` | `Bastion`, `Anvil` | `4` Apex / `GildedLance` / `GildedPlate` | `2 × InstantCoreKit` | Closed (`<= 580 m` Sion / `260 m` Desert) |

Wave 0 puts light skirmishers and common repairs across the valley so contenders start mobile without handing out siege armor on the rim. Heavy mechs, gilded Imperial gear, and instant core kits arrive strictly inside contested mid-match Patron waves announced globally over Imperial Broadcast.

## 3. Field Repair & Ratio-Monotonic Armor Invariant

Field recovery splits into two distinct glowing beacon classes rendered through dedicated emissive shader roles:

- **`SlowPatch` (emerald beacon):** Applies a `10.0 s` proportional heal-over-time restoring `30%` of `MaxCoreHp` and `40%` of per-cell armor. Common across Wave 0 and Wave 1, keeping wounded rigs in the fight without negating focused burst fire.
- **`InstantCoreKit` (aqua-mint beacon):** Contested Wave 1–3 drop only. Immediately restores `45%` `CoreHp` and `60%` cell armor while dropping grid temperature by `25°C` so a brawler who wins a hot drop zone can pivot straight into the next engagement.

### Closing Swap-Heal & Cargo-Equip Armor Farms

Previously, swapping into a dropped hull or unmounting and re-bolting armor modules could refill stripped grid cells. `ChassisGrid` now enforces strict **per-cell armor ratio monotonicity** unconditionally:

1. **Module equip / unmount / cargo swap:** For every active cell `(x, y)`, the post-operation armor ratio `Armor[x, y] / MaxArmor[x, y]` can never exceed its pre-operation ratio or `MaxArmor[x, y]`. Unbolting and re-bolting armor plating transfers capacity without conjuring hitpoints.
2. **Chassis swaps & salvaged wrecks:** Ground chassis drops carry an explicit `ArmorRatio` (`1.0` for factory pods, `SalvagedWreckArmorRatio = 0.45` for knocked-out wrecks, replicated over `ProtocolVersion 5` as a quantized `ArmorRatioByte`). Swapping out of a damaged rig writes that rig's true remaining armor ratio onto the vacated drop on the ground, making ping-pong swapping mathematically unable to gain armor.

See [Thermal Grid Chassis, Ballistics & Netcode](thermal-grid-ballistics-netcode.md) for the underlying 2D heat conduction solver, `OrdnanceGraph` validator, and `CultNet` `1,152 B` UDP snapshot pipeline.
