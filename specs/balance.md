# Pacing and balance evidence

The target is at least ten minutes for an exceptionally fast player, with a typical active shift around 20–25 minutes. The game uses purchase prices, training costs, competing uses for staff and diminishing manual credit. There is no countdown to unlock handover.

The current balance pass used 12 decision policies, 16 seeds and nine manual input rates. All 1,728 simulated shifts passed the one-hour projection. Times below are elapsed seconds from a fresh shift. Zero clicks/s means no sustained manual clicking after onboarding.

| Manual clicks/s | Fastest | Median | 90th percentile |
|---:|---:|---:|---:|
| 0 | 1796.8 | 2521.8 | 2707.4 |
| 1 | 1084.8 | 1502.6 | 1875.1 |
| 2 | 1014.1 | 1370.1 | 1702.6 |
| 3 | 948.2 | 1247.3 | 1533.8 |
| 4 | 894.6 | 1154.1 | 1416.6 |
| 9 | 759.9 | 992.7 | 1183.4 |
| 25 | 752.3 | 981.1 | 1167.7 |
| 30 | 753 | 982 | 1169.2 |
| 50 | 754.7 | 982.7 | 1167.7 |

All runs include payroll every minute from the first hire. The saved stress route replayed in **683.1 seconds (11:23.1)** with at least 5,055 E remaining during the test. These are simulation results. They neither guarantee a lower bound nor measure real player attention. Recheck the fastest route, median completion, longest gap between useful decisions, hire count, cash at handover and dependence on particular installations after economic changes.

## Controller and Auto-seller

One-hour runs starting empty, no manual input or pickups, same level for hardware and operators, Monolith fully staffed. Battery, Amplifier, Cooler, Capacitor and Resonator are active in each case. No Relay or Stabilizer. Values are whole coins per second rounded down. The simulation includes automatic coordination but does not optimize every floor shortcut.

| Level | Controller only | Auto-seller only | Both |
|---:|---:|---:|---:|
| 5 | 0 | 425 | 450 |
| 7 | 0 | 1519 | 1611 |
| 10 | 0 | 7036 | 7712 |

## Decision policies

At three clicks per second, 188 of 192 shifts transferred at least one operator. The lower median wallet at handover was 5,264 coins. The simulation buys individual training steps and has no UI navigation cost. Optional course buttons are a usability change. The zero-click profile still buys upgrades and sells charge before surplus automation.

| Policy | Median seconds at 3 clicks/s, seeds 1–16 |
|---|---:|
| Direct | 1680.8 |
| Pulse | 1251.8 |
| Automation | 1472.3 |
| Staff | 1310.3 |
| Relay | 1203.8 |
| Controller | 1313.3 |
| Buffer | 1223.3 |
| Rush | 1078.4 |
| Mixed | 1361.3 |
| Lean | 1088.7 |
| Focus | 1069.8 |
| Redeploy | 1010.3 |

Reproduce with `node sim.mjs --seeds 16 --guard`, `node sim.mjs --clicks 9,25,30,50 --hunt 12 --rounds 96 --guard` and `node sim.mjs --replay --guard`.

[Design index](README.md)
