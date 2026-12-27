# What the numbers mean

| Readout | Meaning |
|---|---|
| E | Local charge. The starting store holds 20. A working Battery expands it. |
| Coins | Spendable funds for purchases, hires and permanent training. A coin icon identifies prices and receipts. |
| E/s in the room header | Current automatic click rate times current yield, including active modifiers. Excludes hand clicks and pickups. It can show potential output while storage is blocked. |
| Base E/s | A calculated production rating used for unlocks. It excludes temporary pulses and assumes an active Capacitor. It uses a thermal estimate rather than the instantaneous heat gauge. |
| Room statistics | Metered performance over up to 60 completed seconds in this session. Temporary effects, clicks, sales and blocked output make this differ from the header. |
| Load test | A no-input forecast against a constant consumer starting from the current shift. |
| Map | Projected average useful production and coin income for the unattended room. Local charge stays inside the room. |

Store fractions internally. For example, 1 E of surplus at a 50% fee earns 0.5 coin. The second sale brings the total to 1. Compact quantities use powers of 1,000 (K, M, G, T, P, Ex, Z, Y, R, Q), two decimal places rounded down and then scientific notation. Use a decimal point in both languages. Full integer tooltips round down. Small rates can show hundredths.

### Clicks and energy

The simulation advances in tenths of a second. Each worker accumulates progress independently. A slow worker does not set the speed of the entire team.

After onboarding, count player clicks in one-second production windows anchored to first assignment. The first six have full weight, the seventh gives 0.5, the eighth 0.25 and so on. Total credit for n > 6 is 7 − 2^(6−n). Each click pays its incremental share immediately. Staff clicks have full weight. This controls extreme tapping without making a normal rhythm feel unresponsive.

    E per effective click = (1 + current Amplifier bonus + active Capacitor bonus) × pulse multiplier
    Current automatic E/s = sum of individual automatic click rates × E per effective click
    Base E/s = automatic click rate × (1 + estimated Amplifier bonus + installed working Capacitor bonus)

For base output, use the overheated Amplifier factor when automatic heat exceeds cooling. Otherwise use the cool factor. The peak base rating preserves access even when a person moves away. A temporary lift alone cannot set a new peak.

Normally energy fills the Battery, then the Stabilizer, then reaches the Auto-seller. Unhandled excess is wasted. When both stores are full without a buyer or demand, ordinary production stalls. A timed pulse can be routed to the buffer first. If capacity shrinks, displaced charge is kept separately, can return as capacity recovers and can be sold at face value. Shrinking the Battery cannot create a full-charge premium.

## Prices and purchase decisions

All figures are marginal coin costs. An H1 price buys the installation once. H2 is the cost of moving from H1 to H2. The Monolith is already present. AI is included. These are the undiscounted prices.

| Installation | H1 | H2 | H3 | H4 | H5 | H6 | H7 | H8 | H9 | H10 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Monolith | 0 | 45 | 105 | 310 | 1,350 | 5,100 | 15,400 | 38,500 | 64,800 | 94,000 |
| Battery | 15 | 28 | 50 | 82 | 135 | 280 | 510 | 1,400 | 6,200 | 19,000 |
| Amplifier | 55 | 105 | 240 | 560 | 1,400 | 4,300 | 14,700 | 34,200 | 64,000 | 88,000 |
| Auto-seller | 50 | 75 | 130 | 215 | 365 | 720 | 1,550 | 3,200 | 6,000 | 11,000 |
| Cooler | 108 | 172 | 248 | 392 | 592 | 1,400 | 3,920 | 10,080 | 28,000 | 68,800 |
| Resonator | 710 | 1,320 | 2,600 | 5,400 | 9,500 | 18,300 | 40,500 | 92,000 | 169,000 | 340,000 |
| Capacitor | 1,830 | 3,700 | 6,200 | 11,400 | 19,900 | 37,200 | 66,200 | 96,500 | 117,000 | 138,000 |
| Controller | 2,250 | 3,400 | 5,700 | 9,000 | 13,400 | 21,000 | 34,000 | 55,000 | 89,000 | 144,000 |
| Relay | 13,500 | 21,300 | 38,200 | 68,000 | 121,000 | 226,000 | 384,000 | 653,000 | 1,110,000 | 1,887,000 |
| Stabilizer | 3,200 | 4,900 | 7,400 | 11,000 | 16,000 | 24,000 | 36,000 | 54,000 | 81,000 | 122,000 |

| Hire number | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Coins | 20 | 40 | 80 | 150 | 280 | 560 | 1,200 | 2,450 | 4,900 | 9,000 | 16,000 | 25,000 |

| New personal rank | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Step | 9 | 22 | 65 | 190 | 700 | 2,200 | 7,100 | 21,800 | 42,000 |
| Total from 1 | 9 | 31 | 96 | 286 | 986 | 3,186 | 10,286 | 32,086 | 74,086 |

From hire 13 onward multiply the previous hire price by 1.35 and round up each time. For hardware and training after level 10 multiply the previous undiscounted step by five. Apply eligible discounts to individual steps and round up. There is no designed maximum upgrade level. Only human posts and visual tiers stop at ten.

**Midgame trade-off.** Upgrading an H6 Battery to H7 costs 510 and raises AI from rank 4 to 5. This frees a rank 5 specialist while retaining split sales. Hiring employee seven and training to 5 costs 1,200 + 286 = 1,486. The Personnel tab previews working level, the resulting machine effect and the human bonus before a transfer.

## Floor rewards and attention

Every 75 seconds after onboarding a clock can appear for 12 seconds. Eligible operators work the Monolith, Resonator or Controller and have no active overtime. A Controller already checking every 0.1 seconds cannot benefit and is excluded. Passive devices, paused stations, people in transit and Reserve are excluded. Draw three cards without replacement until the eligible pool is exhausted. Each card independently rolls rarity using the saved seed and clock number. Picking up the clock saves an untimed choice. Skip consumes the clock and awards half a standard coin pickup at full share, once per claimed clock. Credit it to the same statistics row as floor pickups. Overtime carries no pay premium. Production continues while all other actions and pickups are suspended.

| Common profile | Speed | Monolith clicks | Resonator launches | Controller checks |
|---|---:|---:|---:|---:|
| Standard | ×2 | 40 | 2 | 8 |
| Sprint | ×3 | 30 | 1 | 6 |
| Extended | ×1.5 | 60 | 3 | 12 |

At one click per second the three Monolith offers correspond to 20, 10 and 40 seconds of uninterrupted boosted work. Higher ranks finish sooner. Each physical click spends one use. A free fifth-click bonus costs no additional use. Controller budgets use a five-second reference check. A Resonator pulse plus recovery takes roughly 15 seconds, so launches use much smaller budgets. Each activation schedules a shorter recovery or check interval by dividing the normal interval by the speed factor and rounding down to whole tenths, with a one-tick minimum.

| Rarity | Chance | Frame | Use count | Speed increase above ×1 |
|---|---:|---|---:|---:|
| Common | 65% | Steel | ×1 | ×1 |
| Rare | 25% | Blue | ×2 | ×1 |
| Epic | 8% | Purple | ×2 | ×1.5 |
| Legendary | 2% | Gold | ×3 | ×2 |

A Controller check spends one use even if no pulse fires. Waiting between actions never spends uses. Lifting an operator immediately forfeits all remaining uses, even on cancellation or return to the same post. Direct reassignment and release to Reserve also end overtime. Pausing the machine preserves the count. Temporary boosts are excluded from clearance and load projections.

After the first assignment, spawn at most one reward at a time on accessible floor space away from people, installations and obstructing UI. Avoid new spawns while carrying someone, viewing the map, using a blocking dialog or hiding the tab. A pickup lasts **five seconds**. Collection lifts and fades the icon, credits the resource and adds a rotating incident to the journal. The running joke is that someone misplaced company property.

- Regular interval is uniformly 18–30 seconds, averaging 24. A purchase defers the extra opportunity by 5–7 seconds without postponing the regular opportunity.
- After a spawn the next extra opportunity is 4–6 seconds away, falling to 3–5 seconds when at least 20 seconds have elapsed since the last purchase.
- A missed reward suppresses extra spawns until the next regular interval measured from expiration. There is no immediate replacement.
- Choose coins or lightning equally, except that full storage without an active seller forces coins. Coins go straight to the wallet. Lightning enters the normal deposit route.
- Let share = min(1, seconds since prior spawn / 24). Nominal yield uses automatic click rate × (1 + working Amplifier stage + potential Capacitor bonus), without temporary pulses. Reward = 2 × max(1, round(max(3, 1.5 × nominal yield) × share)). More frequent finds divide the underlying budget. The minimum still makes early pickups meaningful.

[Design index](README.md)
