# Handover and load testing

The only acceptance criterion is a passing automatic **1,500 E/s** supply projection. The report is accessible from Actions. CL-4RK announces the quota at 75% of target, or 1,125 current automatic E/s. The cue can occur during a pulse. It does not certify readiness.

| Peak base E/s | Additional trial | Forecast length |
|---:|---:|---:|
| 220 | 150 E/s | 120 s |
| 400 | 350 E/s | 120 s |
| 750 | 750 E/s | 120 s |
| Final test | 1,500 E/s | 3,600 s |

1. Copy the current shift, including charge, reserve, heat, people, configured automation and cycle progress. Clear temporary overtime uses in the copy. Leave the live payroll timer untouched. Simulate immediately. The player does not wait an hour or earn forecast money.
2. Run 36,000 steps for the final test. No manual clicks, pickups or further purchases. Existing automatic controls operate. Subtract 150 E of demand per step before storing or selling new output.
3. Reject on the first unmet draw. Otherwise compare minimum combined Battery and Stabilizer energy during 20–50% and 70–100% of the forecast. Allow a fall of at most max(1, 3 × automatic click rate) E for timing noise. A deeper decline fails the stability check.
4. Plot the combined Battery and buffer reserve over the projection, retaining the low point of each interval. Report minimum Battery charge, time of first shortage or a falling reserve warning. Retest after adjusting the room. A passing report offers **Hand over facility**. The worker validates again and refuses handover while staff are held or running.
5. CL-4RK announces the new departmental status and the planned research site. Handover reveals the map without resetting the room or awarding a cash grant. The player can return and change the accepted setup. A successful finite test is evidence for this configuration, not a guarantee of endless supply.

**Diagnosing a failure.** If the first pulse arrives too late, charge the buffer before testing. If successive low points keep falling, additional storage only delays the shortage. Improve automatic click rate, sustained yield, cooling or pulse coverage. Selling down to zero just before testing can make an otherwise capable shift fail.

[Design index](README.md)
