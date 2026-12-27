# Personnel and automation

### Identity and movement

Each recruit starts at personal rank 1. Choose male or female with equal probability, then select a matching given name, surname, sprite and voice. The international pool combines 16 given names per gender with 32 surnames. Avoid duplicate full names while possible. There are eight sprite families, four per gender, and 64 two-sentence biographies. Pick randomly among the least-used stories for that gender. Names and bios are localized. Identity survives transfers and reloads.

- Hire into Reserve, which holds nine people including those already returning through the door. Total employment can exceed nine. Every employee counts toward the next hire price.
- The Monolith accepts one person per purchased level, up to ten. Every other installed device has one human post. AI occupies no human slot.
- A short click on a floor operator opens their station. Begin dragging after 6 CSS pixels with a mouse or 10 with touch. The hand lifts the person by the collar. Motion gives the body inertia. Fast movements trigger brief voice reactions.
- A held person stops contributing. A legal drop takes an empty post without replacing anyone. At the Monolith, use a free slot. Movement around equipment and the cube is visible.
- Dropping on the floor or on a full post sends a floor employee back to the original job. A person taken from Reserve returns through the door on a missed drop. Dropping on the door or returning someone through Personnel sends them to Reserve if space permits.
- No payroll, firing, transfer charge or duplicate machines. Pausing a device suppresses its operation, AI and sound while preserving its purchase and assignment.

### Rank calculation

1. Personal rank is permanent. Add the active Rank Relay signal to humans working at other posts, including the Monolith. Call the result P. The Relay cannot promote itself. Reserve workers receive no signal.
2. Equipment has built-in AI according to the installed level H. The Monolith never gets AI. The assistant announces the first activation when it happens. Do not spoil it in early purchase hints.
3. For a device, working stage S = min(H, max(P, AI)). Skill rank Q starts at S. A Relay mentor can grant a skill threshold without changing S, but Q never exceeds H. The Monolith crew retains independent personal skills. A device without a human or AI is idle.
4. A human also supplies a local bonus b = min(0.10, 0.01 + 0.04 × (P − 1) / 9). Without a human b = 0. This is 1% at P1 and 5% at P10. Apply it only to the parameters described below. AI and human ranks do not add together.

| H | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Above 10 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| AI rank | 0 | 0 | 0 | 0 | 3 | 4 | 5 | 7 | 8 | 10 | H |

**Example.** An H7 device with a P7 operator works at S7, with Q7 abilities and a human bonus. Moving that person away leaves S5 and Q5. An H10 device can retain its full ten stages on AI alone but loses the local human bonus.

Train individually in Reserve or on duty. In Upgrades, toggle between single steps and courses to the next personal rank of 3, 5, 7 or 10. A course pays each discounted step at once. Beyond 10 the same button buys one rank. Group training targets assigned people below the relevant installed level, counting the ordinary signal. It ignores borrowed skills and AI. A room-wide purchase accounts for the signal the trained Relay operator will provide. The displayed total covers the missing steps and is paid in one operation. No automatic spending.

[Design index](README.md)
