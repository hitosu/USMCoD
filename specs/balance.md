# Pacing and balance evidence

The target is at least ten minutes for an exceptionally fast player, with a typical active shift around 20–25 minutes. The game uses purchase prices, training costs, competing uses for staff and diminishing manual credit. There is no countdown to unlock handover.

The current balance pass used 12 decision policies, 16 fresh seeds (17–32) and nine manual input rates. All 1,728 simulated shifts passed the one-hour projection. Times below are elapsed seconds from a fresh shift. Zero clicks/s means no sustained manual clicking after onboarding.

| Manual clicks/s | Fastest | Median | 90th percentile |
|---:|---:|---:|---:|
| 0 | 2516.6 | 3528.1 | 3940.1 |
| 1 | 1149.8 | 1632.6 | 1872.6 |
| 2 | 1066.0 | 1515.1 | 1735.1 |
| 3 | 1006.6 | 1386.8 | 1580.3 |
| 4 | 960.9 | 1308.6 | 1491.6 |
| 9 | 858.0 | 1142.6 | 1320.9 |
| 25 | 853.3 | 1129.3 | 1310.5 |
| 30 | 853.4 | 1127.4 | 1311.4 |
| 50 | 850.2 | 1130.3 | 1313.7 |

The 960 stress searches at 25 and 50 clicks/s reached 661.7 seconds. A further 768 runs around the previous record varied seeds, purchase weights and level ceilings at 9, 25 and 50 clicks/s. The best reached **632.7 seconds (10:32.7)** at 50 clicks/s with at least 5,508 E remaining under the one-hour load. Replay it with the saved plan in `sim/fastest.json`. All 3,456 runs passed. No sampled route finished under ten minutes. This is empirical evidence, not a lower bound. The fastest route skipped the Seller, Capacitor and Stabilizer. The active simulation releases full Capacitors and doubles extraction on cooldown. Idle policies rely on installed automation and prioritize the first fee reductions before extra seller training.

## Late pacing and heat

At 3 clicks/s, median unlock times were 573.8 s for the Capacitor, 885.8 s for the Extractor and 1,037.3 s for the handover briefing. Of 192 runs, all bought the Capacitor, 24 reached automatic discharge and 34 bought the Stabilizer. These frequencies reflect programmed policies, including explicit skips. They are not estimates of player preferences. The 90th percentile of the longest recorded gap between paid purchases after 100 E/s was 75 s. The median longest interval between decisions or collected drops was 36 s. These intervals exclude repeated clicks and manual machine actions.

At the same input rate, the redeployment policy finished in a median 1,122.8 s versus 2,181.8 s for the automation policy, which skips manual machine actions and sales. The policies differ in multiple decisions. Monitor that spread and the late purchase gaps before changing global prices. The active median remains within target.

One-hour trials with one Monolith operator, continuous surplus sales and no Cooler compared passive recovery of 3, 5, 7 and 10 points per second. At Amplifier stage 1 the share of time offline was approximately 25%, 16%, 13% and 9%. Five points makes a manual vent worth two seconds of basic recovery. With matched cooling and no manual input there were no outages.

## Early staffing example

Three rank-3 operators produce 5.28 E/s on a level-3 Monolith. Transferring one to the first Amplifier leaves 3.52 clicks/s at 2 E per click, or 7.04 E/s until overheating. With empty storage and wallet, no Battery or further manual clicks, immediate sales at capacity and a final partial sale, the fourth hire becomes affordable in about 22 seconds instead of 31. A payday in that window can delay the purchase.

Run `node sim/balance.mjs --seed 17 --seeds 16 --guard`, `node sim/balance.mjs --clicks 25,50 --hunt 6 --rounds 80 --guard` and `node sim/balance.mjs --replay --guard`.

[Design index](README.md)
