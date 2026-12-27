# Pacing and balance evidence

The target is at least ten minutes for an exceptionally fast player, with a typical active shift around 20–25 minutes. The game uses purchase prices, training costs, competing uses for staff and diminishing manual credit. There is no countdown to unlock handover.

The current balance pass used 12 decision policies, 16 seeds and nine manual input rates. All 1,728 simulated shifts passed the one-hour projection. Times below are elapsed seconds from a fresh shift. Zero clicks/s means no sustained manual clicking after onboarding.

| Manual clicks/s | Fastest | Median | 90th percentile |
|---:|---:|---:|---:|
| 0 | 2530.6 | 3576.1 | 3916.1 |
| 1 | 1079.9 | 1627.6 | 1831.4 |
| 2 | 1013.5 | 1510.1 | 1697.6 |
| 3 | 965.2 | 1386.8 | 1617.8 |
| 4 | 911.2 | 1310.1 | 1544.1 |
| 9 | 818.1 | 1140.9 | 1347.9 |
| 25 | 814.5 | 1126.1 | 1340.3 |
| 30 | 817.1 | 1127 | 1329.6 |
| 50 | 814.5 | 1127.3 | 1332.5 |

The standard 512 stress searches at 25 and 50 clicks/s reached 666.4 seconds. Another 384 variations of the best strategy reached **633.8 seconds (10:33.8)** at 25 clicks/s with at least 5,507 E remaining. All passed. No sampled route finished under ten minutes. This is empirical evidence, not a lower bound. The fastest route skipped the Capacitor. The active simulation releases full Capacitors and doubles extraction on cooldown. Idle policies rely on installed automation and prioritize the first fee reductions before extra seller training.

## Late pacing and heat

At 3 clicks/s, the median unlock times were 566.3 s for the Capacitor, 858.8 s for the Extractor and 1,038.8 s for the handover briefing. On the same 192 routes with the new shutdown rules, lowering Capacitor upgrade prices reduced the median completion time from 1,416.8 to 1,386.8 seconds. Automatic discharge was installed in 23 runs, up from 17. The 90th percentile of each run's longest gap between paid purchases after reaching 100 E/s fell from 85.5 to 76.5 seconds. The storage policy now pursues level 10 and the test screening includes automatic discharges.

One-hour trials with one Monolith operator, continuous surplus sales and no Cooler compared passive recovery of 3, 5, 7 and 10 points per second. At Amplifier stage 1 the share of time offline was approximately 25%, 16%, 13% and 9%. Five points makes a manual vent worth two seconds of basic recovery. With matched cooling and no manual input there were no outages.

## Early staffing example

Three rank-3 operators produce 5.28 E/s on a level-3 Monolith. Transferring one to the first Amplifier leaves 3.52 clicks/s at 2 E per click, or 7.04 E/s until overheating. With empty storage and wallet, no Battery or further manual clicks, immediate sales at capacity and a final partial sale, the fourth hire becomes affordable in about 22 seconds instead of 31. A payday in that window can delay the purchase.

Run `node sim/balance.mjs --seeds 16 --guard`, `node sim/balance.mjs --clicks 25,50 --hunt 4 --rounds 64 --guard` and `node sim/balance.mjs --replay --guard`.

[Design index](README.md)
