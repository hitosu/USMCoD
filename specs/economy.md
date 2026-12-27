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

**Midgame trade-off.** Upgrading an H6 Battery to H7 costs 510 and raises AI from rank 4 to 5. This frees a rank 5 specialist while retaining split sales. Hiring employee seven and training to 5 costs 1,200 + 286 = 1,486. The Personnel tab previews working level, skills and the human bonus before a transfer.

## Floor rewards and attention

Every 75 seconds after onboarding, a clock appears for 12 seconds if anyone is at work. Three square cards pair randomly sampled operators with fixed offers. The first doubles the employee's contribution for 20 seconds, the second triples it for 10 seconds, and the third multiplies it by 1.5 for 40 seconds. The draw uses a saved seed and the pass number. Operators are distinct until all eligible workers have appeared. Paused, carried, walking and reserve employees are excluded. The 12-second limit only applies to the clock on the floor. Claiming it saves the three assignments and opens a mandatory, untimed choice. Production continues, but other actions and pickup timers pause. Reloading restores the pending choice. The selected boost starts when confirmed.

A single click activates the chosen person's card. The shrinking ring displays the remaining time and multiplier. The boost follows that person through transfers. On the Monolith it affects click speed. On equipment it multiplies only the local human bonus b. It never increases base clearance or projected load-test rates. The simulator chooses the highest estimated incremental contribution over the offer duration.



After the first assignment, spawn at most one reward at a time on accessible floor space away from people, installations and obstructing UI. Avoid new spawns while carrying someone, viewing the map, using a blocking dialog or hiding the tab. A pickup lasts **five seconds**. Collection lifts and fades the icon, credits the resource and adds a rotating incident to the journal. The running joke is that someone misplaced company property.

- Regular interval is uniformly 18–30 seconds, averaging 24. A purchase defers the extra opportunity by 5–7 seconds without postponing the regular opportunity.
- After a spawn the next extra opportunity is 4–6 seconds away, falling to 3–5 seconds when at least 20 seconds have elapsed since the last purchase.
- A missed reward suppresses extra spawns until the next regular interval measured from expiration. There is no immediate replacement.
- Choose coins or lightning equally, except that full storage without an active seller forces coins. Coins go straight to the wallet. Lightning enters the normal deposit route.
- Let share = min(1, seconds since prior spawn / 24). Nominal yield uses automatic click rate × (1 + working Amplifier stage + potential Capacitor bonus), without temporary pulses. Reward = 2 × max(1, round(max(3, 1.5 × nominal yield) × share)). More frequent finds divide the underlying budget. The minimum still makes early pickups meaningful.

[Design index](README.md)
