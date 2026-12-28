# Installations in order of discovery

| Installation | Permanent access | What it changes |
|---|---|---|
| Monolith of Day Zero | Start | Human click production and staffing capacity |
| Volskaya Battery | First assignment | Storage and sale timing |
| Mori Amplifier | 3 base E/s | Adds yield at a thermal cost |
| Gross Auto-seller | 8 | Converts new surplus while keeping the charge |
| Kovács Cooler | 20, or vent at 60+ heat, or overheat | Offsets automatic heat and eventually stores cold |
| Rivera Resonator | 45 | Turns clicks into temporary production bursts |
| Chen Capacitor | 100 | Compounds ten timed layers into a discharge |
| Kessler Extractor | 165 | Generates power independently of clicks |
| Okafor Stabilizer | 700 | Carries energy across gaps between bursts |

Access follows peak base E/s. It does not require buying every preceding machine. Only one of each type can be installed. Physical positions are fixed. From the door clockwise, the upper right houses the Stabilizer and Battery, the right wall the Capacitor, the lower right the Resonator, the lower left the Cooler and Amplifier, and the upper left the Extractor and Auto-seller. The Monolith occupies the center.

### Hardware reference

Each column gives one **working stage** before human bonuses, except for the Monolith where it gives installed level. Skills are listed separately below. Hardware and training continue beyond the tenth visual tier.

| Effect | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Monolith posts | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| Battery added E | 80 | 160 | 320 | 640 | 1,200 | 2,000 | 3,200 | 5,000 | 7,500 | 10,000 |
| Battery premium % | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 45 | 50 |
| Amplifier added E/click | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| Seller fee % | 90 | 70 | 56 | 46 | 38 | 31 | 25 | 20 | 15 | 10 |
| Cooler heat removed/s | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| Resonator multiplier | 1.5 | 1.65 | 1.8 | 2 | 2.15 | 2.3 | 2.5 | 2.65 | 2.8 | 3 |
| Capacitor growth at Monolith 5, % | 24 | 26 | 28 | 30 | 32 | 34 | 36 | 38 | 40 | 42 |
| Extractor E/s per Monolith level | 16 | 32 | 48 | 64 | 80 | 96 | 112 | 128 | 144 | 160 |
| Stabilizer buffer E | 750 | 1,500 | 2,250 | 3,000 | 4,500 | 6,000 | 7,500 | 9,000 | 10,500 | 12,000 |

### Monolith of Day Zero

Radiocarbon dating shows the monolith will be manufactured 46 years from now. Procurement has already received the invoice.

The artifact is the only source of ordinary clicks. Support installations cannot replace its people. Player clicks work without staff. Each operator produces 1 + 0.3 × (P − 1) clicks/s before the following modifiers.

- **P3 — pair.** With at least two people on the cube, each qualifying worker gains 10% speed.
- **P5 — double.** Every fifth regular click by this employee generates one more. The long-run multiplier is 1.2.
- **P7 — insulation.** The qualifying share of automatic click speed contributes half as much to the positive heat multiplier.
- **P10 — lead.** One highest-ranked eligible operator speeds up every other cube worker by 10%. Leads do not stack.
- **Above H10.** Keep ten posts. Each further hardware level adds 5% of the pre-upgrade baseline to automatic speed, linearly. The statistics button first appears at H5.

### Volskaya Battery

Vera Volskaya locked a thunderstorm in a safe. The first inventory ended when the same bolt of lightning struck the accountant twice.

Each working Battery stage covers one active Monolith operator, fastest first. Capacity is the larger of 20 + table addition × (1 + b) and five seconds of the covered workers’ combined automatic output at cool yield plus baseline extraction, rounded up. Buying a slot or adding a slower worker cannot dilute coverage. The starting store holds 20. After S10 the table addition grows by 20% per stage.

Click a working Battery to gain 10% of its current capacity, rounded down to whole E, once every 24 seconds. Route this through normal storage and surplus sales. If both stores are full and there is no buyer, leave the action ready. Manual charging contributes nothing to the sustained output forecast.

A normal sale empties the store at one coin per E. A qualifying full sale adds 5% per S, capped at 50%. The premium applies only to the charge actually sold. The Stabilizer is separate.

- **Q3.** A 95% charge qualifies as full.
- **Q5.** Sell only the amount above half capacity, preserving a working reserve.
- **Q7.** A qualifying partial sale also earns the premium.
- **Q10.** AI at H10 can sustain all stages and skills. There is no separate fourth sale action.

### Mori Amplifier

Akira Mori wanted to hear what the Monolith was whispering. The first word blew every fuse on the floor. The second still powers the emergency lights.

Add S E to each manual and automatic click before pulse multiplication. An S3 Amplifier makes a plain click worth 4 E. Heat changes the added part only. At 100 heat the Amplifier shuts down until heat reaches zero. During shutdown Monolith clicks and new Capacitor layers use the unamplified click value, even during a cold lock. No heat accumulates. Each second removes 5 points plus the Cooler stage. The automatic valve stays closed during recovery. Clicking the Amplifier immediately removes up to **10 heat points** without consuming charge or putting the automatic valve on cooldown.

- **Q3.** Automatic venting removes 6 points per Cooler stage instead of 4, up to 60.
- **Q5.** Increase shutdown cooling from 5 to 8 points per second before adding the Cooler.
- **Q7.** Below 40 heat, increase the Amplifier contribution by 10%.
- **Q10.** Below 40 heat, replace the 10% bonus with 20%. A cold lock can extend this benefit.

### Gross Auto-seller

Felix Gross designed a system to sell surplus energy with minimal human involvement. The only person it needed was the holder of the account that received the commission.

Only fresh surplus reaching the outlet is sold. The machine never empties the Battery by itself. Through S10 use the table above. From S10 onward, the signed price adjustment in percentage points is S − 20. S20 sells at face value, S21 pays a 1% premium and each subsequent stage adds one more percentage point. Display zero as no fee and positive adjustments as premiums. Manual sales are unaffected. Net coins per E = (1 + adjustment / 100) × (1 + b) × (1 + 0.05 × min(10, Battery stage)), before contracts and block payments. This formula can exceed one coin per E. Stored fractions are retained.

- **Q3.** One additional coin per accumulated 100 E sold automatically. Keep the remainder.
- **Q5.** The manual contract paying 10% more on surplus lasts eight seconds instead of three. Starts must be at least 30 seconds apart. During an active Resonator pulse, fresh surplus automatically starts a ready contract.
- **Q7.** New surplus can also start a ready contract between pulses. If the Resonator has at least 100 charge, automatic firing is enabled and recovery ends within three seconds, wait for the pulse.
- **Q10.** Two additional coins per 100 E on top of the hardware block payment. At Q3 and above the block payment is 1 through S6 and then 2, 4, 7 and 12 at S7–10.

### Kovács Cooler and the heat budget

Kovács designed a cooling system for the Amplifier. Accounting borrowed the prototype to freeze his salary.

Settle heat and cooling together once per second. During uninterrupted automatic production the entire team generates one point per Amplifier stage per second. Each effective player click adds 0.25. Subtract one point per working Cooler stage per second. Equal active stages hold steady without player input. An S2 Amplifier and S1 Cooler generate a positive difference of one before mitigation. No generation gives one additional point of passive cooling.

Multiply a positive difference by (1 − 0.5 × insulated speed share) × (1 − Amplifier b) × (1 − Cooler b). Apply further protection below. Clamp heat to 0–100.

- **Q3.** Above 80 heat reduce further positive gain by 25%.
- **Q5.** At 90 or more, the automatic valve can vent under thermal pressure. The valve has an eight-second cooldown.
- **Q7.** Bank up to 30 unused cooling points after heat is cleared. Spend them against later positive gain.
- **Q10.** Spend 30 cold to preserve the Q10 Amplifier bonus for a pulse starting below 40 heat.

### Rivera Resonator

Alma Rivera sustained record output for six seconds. The planning department had time to make it the new quota.

Accumulate 100 effective clicks. Click the machine to multiply the entire click yield for six seconds. Recovery begins after the pulse and lasts 10 × (1 − b) seconds, rounded up to a tenth. Above S10 add 0.1 to the multiplier per stage.

- **Q3.** Firing still requires 100 clicks but spends only 80.
- **Q5.** Auto-fire when charged and ready. The player can hold fire.
- **Q7.** Capacity rises to 200. During the load test, when the Battery is more than 200 E below capacity, spend 100 from a full double charge to shorten recovery by up to two seconds, once per cycle. This bridge can be disabled.
- **Q10.** Every third pulse lasts three additional seconds.

### Chen Capacitor

Lin Chen proved that energy could be stored almost indefinitely. The rest of the proof was found in the next building.

Add one layer every second of operation. Stop at ten layers. With C as stored energy, the next layer adds the current value of one full Monolith click (including heat and pulse effects) plus C × g. No actual click or battery withdrawal is required. The first layer has C = 0.

    g = (0.12 + 0.02 × min(10, Monolith H) + 0.02 × min(10, Capacitor S)) × (1 + b)

The glass fills from the bottom by one tenth per layer. Keep the segment strip on the lid above the glass, including while paused. At full charge on a working Capacitor, turn the strip gold and show a lightning bolt on the glass.

Click to transfer the accumulated energy at any time. A full stack gives ×1.5. Show the current discharge and estimated full discharge separately. Project the remaining layers from the current partial charge with automatic actions only. Include the 50% bonus once and divide the unrounded full batch by the entire ten-second cycle to show average E/s. This estimate excludes delays between manual releases and does not add to live output. Clear the layers on discharge. At installed level 10 and above, discharge automatically when full. Use the usual Battery, Stabilizer buffer and surplus sale rules. Retain the charge if all storage is full with no buyer. Pause freezes progress.

### Kessler Extractor

Kessler learned to draw energy from the Monolith without touching it. His patent bears six fingerprints.

The Extractor produces 16 × Monolith H × Extractor S × (1 + b) E every second. It does not depend on clicks, pulse multipliers or heat. Clicking doubles extraction for four seconds with a 15-second cooldown. Overtime speeds up individual cycles. Manual overdrive and overtime do not qualify for the load test.

### Okafor Stabilizer

Okafor found a way to save energy for a rainy day. According to the supply department, it rains every Monday.

Store surplus before sale, up to table capacity × (1 + b). Add 1,500 base E per stage beyond ten. The player can transfer Battery charge into the Stabilizer buffer. During a test, a shortfall draws displaced charge before applying the configured reserve policy.

- **Q3.** Choose which reserve to draw from first during a shortfall, the Battery or the Stabilizer buffer. This setting does not affect charging order.
- **Q7.** Enable priority charging during a Resonator pulse. While the Resonator temporarily boosts energy per Monolith click, all incoming energy fills the Stabilizer buffer before the Battery. Outside the pulse or with this option off, the Battery fills first.
- **Q10.** On non-deficit ticks, move spare charge above half charge into the buffer until it is at least one-quarter full, if enough energy exists.

[Design index](README.md)
