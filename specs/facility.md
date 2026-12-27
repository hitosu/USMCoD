# Facility map and unattended production

The first successful handover changes the apparent scale of the game. Object 001 is a single room on Sublevel 01. The map uses the same viewport as the room plus sidebar. Enter from the map button next to the logo or through the upper door after handover. Select the room preview to return.

    ┌──────┬────────────────────────┐
    │      │  Reserved site (+)     │
    │      │  4 × 3                 │
    │      │                        │
    ├──────┼────────────────────────┤
    │ Lift │  Service corridor 4 × 1│
    ├──────┼───────── door ─────────┤
    │      │  Object 001            │
    │      │  4 × 3                 │
    │      │                        │
    └──────┴────────────────────────┘

Blank cells are unused space. The lift occupies one square to the left of the corridor. The site opposite the door is a placeholder. The elevator awaits clearance. Animated cable traffic runs in both directions. No freight or external energy draw is active yet.

Pan by dragging. Zoom with the wheel, pinch or buttons between 25% and 100%. Fit restores the overview. The room preview uses the purchased installations, with a central plate showing Monolith level, E/s and coins/s. Preserve readable type until the smallest zoom levels. Omit Battery charge.

On map entry, disable overtime in a copy of the room and run it for 600 seconds without player input to settle initial conditions. Over the next 3,600 seconds take average useful production (generated less wasted) and coin income. Apply that income over elapsed map time using a single room profile. Individual worker clicks, local charge, heat and pulse cycles do not advance in the original room during this mode. Recompute the profile on the next exit from the room. This approximation differs from a hidden tab still inside the room, where the detailed economy continues.

The map profile measures gross sales before payroll. The shared payday clock advances independently and pays the entire roster from the live wallet. Returning to the lab resumes any unused overtime actions. Map previews and forecasts spend neither wages nor overtime uses. The facility report shows a rolling minute of rates for this visit and a separate payroll breakdown. Its journal records power changes, handover and facility paydays. The map loops Grid Dispatch.

## Beyond the first level — planned, not playable

**Object 001 is the opening chapter.** The long-term game is an expanding underground research complex. Build horizontally and vertically around service corridors. The lift connects the facility to future expansion. Rooms have distinct processes, manual interactions, production chains and music. Keep earlier rooms productive and allow the player to revisit and optimize them.

### First proposed expansion — Object 002, Research

- The first construction site should initially offer one room type. Pay coins for construction and for enough equipment to start earning **Science**. The player must be able to earn Science before encountering any compulsory Science cost.
- Research initially consumes electricity. Aim to fit its basic room load and first two installations within the 1,500 E/s supply tested in Object 001. Later experiments may require other resources.
- A possible opening is manual sample analysis, then a steady low-output instrument and a slower experiment with a larger payout. Manual calibration could accelerate the long experiment. The machines, recipes, exact yields and interaction are undecided.
- Science will fund later rooms and upgrades. Give the new room a strong initial reason to click, then gradually automate that work. Keep the first room relevant through stable supply and surplus revenue.
- The desired typical handover wallet covers the room and two starting installations. In the 192 runs at three clicks/s with seeds 17–32, the lower median balance was 4,765 coins. This is a budget reference only. Account for staffing, transfers and actual player behavior before setting construction prices.

### Facility economy still to design

Route generation to active consumers first. Sell only the remaining eligible surplus. Keep Battery state local. Carry electricity and eventually freight through corridors. Treat rooms outside the active view as aggregate producers and consumers. Define how often their profiles change, how delivered energy is deducted from sales, how shortages affect experiments and how to prevent counting the same energy twice.

Before opening construction, decide the shared staffing rules, cost of the first research shift, priority between competing loads, recovery from a shortage and what happens when a player weakens a room that already passed. There is no implemented second-room victory condition or final ending yet.

[Design index](README.md)
