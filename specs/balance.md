# Pacing and balance evidence

The target is at least ten minutes for an exceptionally fast player, with a typical active shift around 20–25 minutes. The game uses purchase prices, training costs, competing uses for staff and diminishing manual credit. There is no countdown to unlock handover.

The current balance pass used 12 decision policies, 16 seeds and nine manual input rates. All 1,728 simulated shifts passed the one-hour projection. Times below are elapsed seconds from a fresh shift. Zero clicks/s means no sustained manual clicking after onboarding.

| Manual clicks/s | Fastest | Median | 90th percentile |
|---:|---:|---:|---:|
| 0 | 1754.3 | 2416.1 | 2618.5 |
| 1 | 1075.6 | 1477.6 | 1875.1 |
| 2 | 990 | 1345.1 | 1665.1 |
| 3 | 935.1 | 1229.3 | 1508.3 |
| 4 | 878.1 | 1146.6 | 1385.1 |
| 9 | 751.4 | 982.4 | 1154.9 |
| 25 | 742.7 | 974.3 | 1147.3 |
| 30 | 739 | 972 | 1148.2 |
| 50 | 742.1 | 976.1 | 1150.3 |

The saved stress route replayed in **677 seconds (11:17)** with at least 5,043 E remaining during the test. These are simulation results. They neither guarantee a lower bound nor measure real player attention. Recheck the fastest route, median completion, longest gap between useful decisions, hire count, cash at handover and dependence on particular installations after economic changes.

## Decision policies

At three clicks per second, 188 of 192 shifts transferred at least one operator. The lower median wallet at handover was 5,501 coins. The simulation buys individual training steps and has no UI navigation cost. Optional course buttons are a usability change. The zero-click profile still buys upgrades and sells charge before surplus automation.

| Policy | Median seconds at 3 clicks/s, seeds 1–16 |
|---|---:|
| Direct | 1658.3 |
| Pulse | 1241.3 |
| Automation | 1401.8 |
| Staff | 1290.8 |
| Relay | 1187.3 |
| Controller | 1290.8 |
| Buffer | 1215.8 |
| Rush | 1067.9 |
| Mixed | 1331.3 |
| Lean | 1074.5 |
| Focus | 1058 |
| Redeploy | 992.3 |

Reproduce with `node sim.mjs --seeds 16 --guard`, `node sim.mjs --clicks 9,25,30,50 --hunt 12 --rounds 96 --guard` and `node sim.mjs --replay --guard`.

[Design index](README.md)
