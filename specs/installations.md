# Installations in order of discovery

| Installation | Permanent access | What it changes |
|---|---|---|
| Monolith of Day Zero | Start | Human click production and staffing capacity |
| Volskaya Battery | First assignment | Storage and sale timing |
| Mori Amplifier | 3 base E/s | Adds yield at a thermal cost |
| Gross Auto-seller | 8 | Converts new surplus while keeping the charge |
| Kovács Cooler | 20, or vent at 60+ heat, or overheat | Offsets automatic heat and eventually stores cold |
| Rivera Resonator | 45 | Turns clicks into temporary production bursts |
| Chen Capacitor | 100 | Rewards holding charge |
| Kramer Controller | 220 | Coordinates conditional actions |
| Pryce Rank Relay | 400 | Raises human ranks and lends skills |
| Okafor Stabilizer | 750 | Carries energy across gaps between bursts |

Access follows peak base E/s. It does not require buying every preceding machine. Only one of each type can be installed. Physical positions are fixed. From the door clockwise, the upper right houses the Stabilizer and Battery, the right wall the Capacitor, the lower right the Resonator, the lower left the Cooler and Amplifier, the left wall the Relay, and the upper left the Controller and Auto-seller. The Monolith occupies the center.

### Hardware reference

Each column gives one **working stage** before human bonuses, except for the Monolith where it gives installed level. Skills are listed separately below. Hardware and training continue beyond the tenth visual tier.

| Effect | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Monolith posts | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| Battery added E | 80 | 160 | 320 | 640 | 1,200 | 2,000 | 3,200 | 5,000 | 7,500 | 10,000 |
| Battery premium % | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 45 | 50 |
| Amplifier added E/click | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| Seller fee % | 50 | 25 | 12.5 | 6.25 | 3.125 | 1.5625 | 0.78125 | 0.390625 | 0.1953125 | 0.09765625 |
| Cooler heat removed/s | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| Resonator multiplier | 1.5 | 1.65 | 1.8 | 2 | 2.15 | 2.3 | 2.5 | 2.65 | 2.8 | 3 |
| Capacitor added E/click | 2 | 4 | 6 | 7 | 10 | 11 | 15 | 17 | 20 | 24 |
| Controller check, seconds | 5 | 4 | 3 | 2.5 | 2 | 1.5 | 1 | 0.8 | 0.6 | 0.5 |
| Relay signal | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |
| Stabilizer buffer E | 750 | 1,500 | 2,250 | 3,000 | 4,500 | 6,000 | 7,500 | 9,000 | 10,500 | 12,000 |

### Monolith of Day Zero

The artifact is the only source of ordinary clicks. Support installations cannot replace its people. Player clicks work without staff. Each operator produces 1 + 0.3 × (P − 1) clicks/s before the following modifiers.

- **P3 — pair.** With at least two people on the cube, each qualifying worker gains 10% speed.
- **P5 — double.** Every fifth regular click by this employee generates one more. The long-run multiplier is 1.2.
- **P7 — insulation.** The qualifying share of automatic click speed contributes half as much to the positive heat multiplier.
- **P10 — lead.** One highest-ranked eligible operator speeds up every other cube worker by 10%. Leads do not stack.
- **Above H10.** Keep ten posts. Each further hardware level adds 5% of the pre-upgrade baseline to automatic speed, linearly. The statistics button first appears at H5.

### Volskaya Battery

Vera Volskaya sealed a thunderstorm in a safe. Accounting discovered a full safe could sell for more than its contents.

Each working Battery stage covers one active Monolith operator, fastest first. Capacity is the larger of 20 + table addition × (1 + b) and five seconds of the covered workers’ combined automatic output at cool yield with the Capacitor active, rounded up. Buying a slot or adding a slower worker cannot dilute coverage. The starting store holds 20. After S10 the table addition grows by 20% per stage.

A normal sale empties the store at one coin per E. A qualifying full sale adds 5% per S, capped at 50%. The premium applies only to the charge actually sold. The Stabilizer is separate.

- **Q3.** A 95% charge qualifies as full.
- **Q5.** Sell only the amount above half capacity, preserving a working reserve.
- **Q7.** A qualifying partial sale also earns the premium.
- **Q10.** AI at H10 can sustain all stages and skills. There is no separate fourth sale action.

### Mori Amplifier

Akira Mori tried to hear the cube whisper. Its first word blew the fuses. The second still powers the emergency lights.

Add S E to each manual and automatic click before pulse multiplication. An S3 Amplifier makes a plain click worth 4 E. Heat changes the added part only. At 100 heat, enter the overheated state until heat falls to 60 or less. Clicking the Amplifier immediately removes up to **10 heat points** without consuming charge or putting the automatic valve on cooldown.

- **Q3.** Automatic venting removes 6 points per Cooler stage instead of 4, up to 60.
- **Q5.** Overheating retains 75% of the added yield instead of 50%.
- **Q7.** Below 40 heat, increase the Amplifier contribution by 10%.
- **Q10.** Below 40 heat, replace the 10% bonus with 20%. A cold lock can extend this benefit.

### Gross Auto-seller

Felix Gross found a buyer on the other side of a socket. Engineers eventually found his commission dial.

Only fresh surplus reaching the outlet is sold. The machine never empties the Battery by itself. Each stage halves the preceding fee. Net coins per E = (1 − 2^−S) × (1 + b) × (1 + 0.05 × min(10, Battery stage)), before contracts and block payments. This formula can exceed one coin per E. Stored fractions are retained.

- **Q3.** One additional coin per accumulated 100 E sold automatically. Keep the remainder.
- **Q5.** The manual contract paying 10% more on surplus lasts eight seconds instead of three. Starts must be at least 30 seconds apart.
- **Q7.** New surplus starts a contract automatically when ready.
- **Q10.** Two additional coins per 100 E on top of the hardware block payment. At Q3 and above the block payment is 1 through S6 and then 2, 4, 7 and 12 at S7–10.

### Kovács Cooler and the heat budget

Kovács patented a way to freeze a running experiment. Legal tried it on his pension.

Settle heat and cooling together once per second. During uninterrupted automatic production the entire team generates one point per Amplifier stage per second. Each effective player click adds 0.25. Subtract one point per working Cooler stage per second. Equal active stages hold steady without player input. An S2 Amplifier and S1 Cooler generate a positive difference of one before mitigation. No generation gives one additional point of passive cooling.

Multiply a positive difference by (1 − 0.5 × insulated speed share) × (1 − Amplifier b) × (1 − Cooler b). Apply further protection below. Clamp heat to 0–100.

- **Q3.** Above 80 heat reduce further positive gain by 25%.
- **Q5.** At 90 or more, the automatic valve can vent under thermal pressure. It shares an eight-second cooldown with Controller venting.
- **Q7.** Bank up to 30 unused cooling points after heat is cleared. Spend them against later positive gain.
- **Q10.** Choose how to use 30 stored points. A Q10 Amplifier below 40 heat can hold its cool bonus for a pulse. Alternatively protect the Capacitor by extending its grace by two seconds once per pulse recovery.

### Rivera Resonator

Alma Rivera heard something answer every fifth knock. She asked for an interpreter. The institute sent a generator.

Accumulate 100 effective clicks. Click the machine to multiply the entire click yield for six seconds. Recovery begins after the pulse and lasts (10 − 0.3 × min(10, Controller S)) × (1 − b) seconds, rounded up to a tenth. Above S10 add 0.1 to the multiplier per stage.

- **Q3.** Firing still requires 100 clicks but spends only 80.
- **Q5.** Auto-fire when charged and ready. The player can hold fire.
- **Q7.** Capacity rises to 200. During a supply gap, spend 100 from a full double charge to shorten recovery by up to two seconds, once per cycle. This bridge can be disabled.
- **Q10.** Every third pulse lasts three additional seconds.

### Chen Capacitor

Lin Chen discovered that a half-full Battery could drain nearby appliances. The ethics board drew the line at pacemakers.

At 50% charge activate the table addition × (1 + b) E per click. Above S10 add 2 E per further stage. A sale can temporarily shut it down. Holding charge can outperform repeated full sales.

- **Q3.** Allow two seconds below cutoff before deactivation.
- **Q5.** Lower activation and ordinary cutoff to 40%.
- **Q7.** Starting a pulse at or above activation adds two seconds to it.
- **Q10.** Keep activation at 40% and lower the shutdown threshold to 25%.

### Kramer Controller

Kramer automated his attendance. The console now files overtime claims.

Each working Controller stage cuts Resonator recovery by 0.3 seconds, up to 3 seconds. The Controller checks conditions at its stage interval × (1 − b), rounded up to tenths. After S10 multiply the interval by 0.95 per stage, minimum 0.1 s. Checks can fire a charged Resonator even before it gains independent auto-fire. With a working but inactive Capacitor, automatic fire waits up to two seconds after recovery. Explicit fire and live demand skip the wait. Hold fire always suppresses automatic launches. The Controller never sells stored energy. Manual split sales remain a Battery action.

- **Q3.** Vent before a coordinated pulse when heat is at least 60 and valve conditions permit.
- **Q5.** A Q5 or better Auto-seller starts a ready contract on the first actual surplus during a pulse. A Q7 seller can defer its own automatic contract for up to three seconds if a charged pulse is about to finish recovery. Manual contracts retain priority.
- **Q7.** In cutoff protection mode, checks transfer just enough energy from the Stabilizer to reach Capacitor activation before an automatic pulse or below cutoff. An insufficient reserve is left untouched. Battery-first and buffer-first policies retain priority. Can request a bridge during a load deficit below the Capacitor activation threshold.
- **Q10.** The hardware reaches its half-second base cycle. No separate Q10 command.

### Pryce Rank Relay

Leon Pryce wired a microphone into HR. One announcement promoted the entire shift. HR now mutes him before layoffs.

An active Relay broadcasts 1 + floor(S / 10) ranks. The signal becomes +2 at S10 and +3 at S20. It excludes AI, Reserve and its own operator. Its upgrade price is multiplied by (1 − min(9, S − 1) / 100) for active S, then by (1 − b), rounded up. An inactive Relay has no reduction.

- **Q3.** Reduce training by 10% for assigned people at other posts starting a step at personal rank 1 or 2.
- **Q5.** Choose one operator at another station, including the Monolith, for +1 effective rank on top of the room signal.
- **Q7.** Extend the discount through steps starting at personal rank 6.
- **Q10.** Mentor two different operators. Both may work at the Monolith.

### Okafor Stabilizer

Okafor built a bridge between power surges. The facility has charged a toll ever since.

Store surplus before sale, up to table capacity × (1 + b). Add 1,500 base E per stage beyond ten. The player can transfer Battery charge into the buffer. During a test, a shortfall draws displaced charge before applying the configured reserve policy.

- **Q3.** Choose Battery first or buffer first.
- **S1.** Protect the Capacitor cutoff. Spend normal charge above it, then buffer, then remaining charge if necessary.
- **Q7.** Optionally send pulse generation to the buffer first once the Battery reaches activation.
- **Q10.** On non-deficit ticks, move spare charge above activation into the buffer until it is at least one-quarter full, if enough energy exists.

[Design index](README.md)
