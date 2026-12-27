# Interface and interaction

### Room view

- The header contains the institute logo, map access when available, charge and a segmented meter, a compact room-specific sell button, automatic E/s, shared coins and the statistics button at the far right. The logo opens language, independent sound and music switches, save export and import, and progress reset.
- The room is the direct interaction surface. Click the cube or use Space to generate energy. From H2, holding the cube or Space repeats at four clicks per second. Each working machine has a manual action listed under Floor interactions. The gear toggles the station panel. A short click on an assigned person opens the Personnel tab and scrolls their row into view. Escape closes the panel or cancels a gesture.
- **Equipment** shows status, working level, next upgrade, pause/resume and device controls. **Performance** explains output and modifiers. **Personnel** shows assigned people in rows, training, return controls and group training. Keep tabs close to the gear and scroll long content internally.
- **Actions** includes the full sale, available purchases, next access threshold and load test. Hide the purchase heading when nothing is available. **Personnel** puts hiring above a waiting room that adds a three-seat bench for each new row of recruits. Each seated operator has a visible rank, a tooltip and a draggable sprite. Below it is a collapsible On duty list. **Upgrades** groups hardware and people into collapsible rows, with the current badge, icon, name, target rank and price. Include group training.
- Room statistics become available inside the lab at Monolith H5. On the map the same icon opens a facility report with the same two charts, colors and numeric tooltips as the room. Keep up to 60 seconds of incoming energy and coin rates from the current map visit. Show inflow, outflow and balance per second for energy and coins. Subtract outflow from inflow before display rounding. Positive balances use a green plus, negative balances a red minus and zero a neutral color. Purchases, hiring and training do not count as automatic expenses. Consumption counts energy used by other rooms and excludes surplus sales. The map report does not poll room statistics.
- In the room report, each installation has a row, current level, operator portraits and ranks, E/s and coins/s, plus upgrade and group training controls. Names and biographies belong in tooltips. Include room totals and recent trend plots.
- Attribute baseline click energy to the cube, additive yield to the Amplifier and Capacitor and pulse gain to the Resonator. Support machines can show no direct output despite raising the total. Net automatic sales belong to the Auto-seller. Manual receipts follow stored energy sources, with the premium credited to the Battery. Group floor pickups, skipped overtime rewards and prior charge separately. Keep gross sales in the chart. Deduct assigned staff payroll per second in the room total. The facility coin balance includes all wages exactly once, including Reserve. See [payroll rules](personnel.md).
- The footer opens a timestamped shift log of the latest 100 entries. Aggregate repeated automatic sale notices over 30 seconds. The facility has its own journal.
- Use color-coded custom tooltips for purpose, current state, numerical contributions, exact amounts and upgrade comparisons. Hovering a linked row or gear highlights the corresponding installation. Highlight the person with a ring. A warning beside a floor operator marks a rank shortfall.

### Presentation and controls

Use a dark industrial pixel-art room with tiled flooring, hazard paint, warm wall lamps, exposed cables and a luminous central artifact. Avoid permanent occupancy squares under machinery. Keep level displays and indicators above cables in drawing order. Segment displays sit at equipment bases and above people. Small filled and empty squares show purchased posts only. Equipment has distinct idle and working frames. People walk, work and swing when lifted. Through level ten, silhouette and equipment detail convey progression alongside the changing badge color.

The UI resembles old laboratory equipment. Translucent plastic keys light from within, brighten on hover and lose illumination when disabled. Ledger tabs identify the active section. Use consistent left-aligned upgrade arrows and target levels, right-aligned coin prices, and avoid breaking a price across lines. The animated hand cursor belongs to the player. Keep it through drag, scrolling and overlays. Local fonts and downsampled sprite sheets preserve the style across machines.

Use the visible viewport for the header, play area and journal. On a normal laptop, fill most of the width. Center the game with side margins on extreme ultrawide windows. Extend floor and wall sections around the door instead of deforming the artwork. The logical floor is 1,200 × 800. At landscape phone sizes keep the sidebar alongside the room. In portrait stack it below the room. Compact the assistant, tabs, controls and spacing on small screens. Scroll long lists inside the panel. The door, buttons and floor targets must remain aligned after resize.

### Audio, language and persistence

Manual clicks lead the mix. Vary pitch and level. Worker clicks are quieter. Operating machinery uses event sounds or a low continuous layer for sustained activity. Inactive equipment is silent. Quick pulls elicit a voice appropriate to the employee. End the reaction on release. The soundtrack keeps a regular work rhythm with small phrase variations, restrained high frequencies and no intrusive solo.

Object 001 cycles **Overtime Approved**, **Night Shift Inventory** (clean edit) and **Coffee Relay**. The respective transition overlaps are 1.58, 1.43 and 2.84 seconds. Coffee Relay plays at 80% of the other tracks' gain. Future rooms should have distinct scores.

English is the default. Russian is selectable from the global menu. Localize controls, numeric labels, character names, biographies, lore, assistant dialogue and logs. Keep translated text short enough for the narrowest panel. CL-4RK has speaking, pointing and idle poses. Remember dismissed topics. Introduce charging, sale, hiring, placement, buying, training, AI discovery, transfers, Relay operation and load testing in context.

The game is a JavaScript web page with Canvas, DOM controls and a dedicated economy worker. Save locally for the current browser origin under `usmcod.room.shift`, on actions, periodically during play and on page hide. Use one active tab per save. The menu exports progress and tutorial history as JSON. Import validates the file and asks before replacing progress. Both journals clear on import. Restore a stable assignment after interrupted gestures. Hidden tabs stop drawing and settle elapsed production in batches while the page remains running. Closing the page does not grant offline income. Reset clears the shift, journals, outstanding sale notices and tutorial history.

## Startup and recovery

- Load an independent startup monitor before the game module. Record module readiness, each initial sprite sheet, save presence, the simulation request and first reply, the first completed frame and the first automatic economy update. Use the `[USMCoD]` prefix at console debug level. Page timings start at navigation. Worker timings start at initialization. Never log save contents.
- The simulation normally runs in a dedicated module worker. If initialization fails or no snapshot arrives within 4.5 seconds, terminate that worker before starting the same simulation locally through a MessageChannel. Reuse the original save. Never run two economies. Report a missing local response after six seconds.
- After window load, allow 12 seconds per startup stage for modules, graphics and initial state. Once the simulation starts, require both a completed frame and an automatic update within five seconds. Ignore elapsed time while hidden and restart the check on visibility. On timeout show the missing step and a reload button, and raise a console error. Close the warning if startup completes. Stop monitoring after success.
- Both locales use the same checks. Keep the sale hint for an empty battery separate from the low-reserve advice in the load test. Show working level once where equipment skill matches it. In an AI handoff, distinguish level changes from their effect on output, capacity or cost.

## Shift upgrades

Hold Shift over installation upgrades in the sidebar, station panel or statistics table to include training for all assigned operators up to the new level. The combined price includes active Relay bonuses and tuition discounts. The button is disabled if the wallet cannot cover the total. One purchase applies both changes atomically. Releasing Shift or leaving the window restores hardware-only prices. Standalone training buttons are unaffected.

## Sprite layout

Prepare art above display resolution and downsample it once for delivery. The room renderer reads lossless WebP at the same frame sizes as its canvas cache. Keep the floor and corridor at full resolution. Load crew sheets on first use and fetch equipment tiers and animation variants as they appear.

- Each crew sheet uses four columns and three rows of 72 px squares. Hand frames are 58 px, hats 96 px and assistant frames 176 px.
- Cooler, controller and stabilizer sheets have three columns of 192 px cells. The rows contain neutral, idle and working frames. Leave a clear outer pixel on every cell. Run `node tests/measure-machines.mjs` with FFmpeg to check the alpha edges.
- The Monolith and other equipment share three 192 px columns. The top row is 192 px high, the bottom row is 209 px and the middle row uses the remaining height for coil effects. Align to the bottom edge. Relay sheets have five columns and two rows of 192 px squares.

## Floor interactions

Clicking a working installation uses its local action. Hover shows the effect and the remaining and total click cooldown in tenths of a second. A shrinking amber strip below the machine badge indicates a blocked click. A retry flashes the strip red and plays a short descending rejection tone without resetting the timer. A Resonator recovering from a pulse can still accept charges until its cells are full. The cog still opens settings. A floor tap never toggles an automation rule.

| Installation | Manual effect | Cooldown |
|---|---|---|
| Controller | Run a check on the next tick | 3 s |
| Battery | Generate one E per working level | 3 s |
| Amplifier | Remove ten percentage points of heat | None |
| Cooler | Prevent new heat for two seconds | 10 s |
| Resonator | Fire a ready pulse, otherwise add up to five charges | 3 s for charging |
| Auto-seller | Raise surplus revenue by 10% for three seconds, or eight at skill five | 30 s shared with contracts |
| Capacitor | Generate the whole energy value of its click bonus | 3 s |
| Relay | Advance every Monolith operator by a quarter cycle | 10 s |
| Stabilizer | Move stored energy into available buffer space | None |

Draw Amplifier heat and Resonator charge as live numbers inside the equipment artwork. Match the display to the tier and use the current charge limit of 100 or 200. Align headgear to each crew sprite and pose, including the carried pose.

The blue chip beside the installed level shows the autonomous working level. Handing a post to AI releases its operator immediately, reserving a place in Personnel until the operator walks through the door. The handoff preview includes the loss of personal bonus and the change in working level.

## Next installation

Actions previews the next locked installation in base production order. The card shows its level-one sprite, name and peak base production against the unlock threshold. Hover for the first-level benefit, purchase price and unlock condition. Tap or use the keyboard to expand the same information inline. The Cooler can unlock early through venting. Hide the preview once all installations are unlocked.

## Overtime details

The dialog states that overtime is unpaid and shows the one-time coin reward for skipping. Cards show the boosted speed or interval and number of actions. The ring tracks remaining uses. Worker and station tooltips show the remaining count and warn that lifting or releasing the worker ends overtime.

Hover a card or hold it on touchscreens to see the installation name, changes, what consumes a use and how the bonus can be lost. The overtime dialog is centered on the room and kept inside the viewport. Common, Rare, Epic and Legendary passes use steel, blue, purple and gold frames with distinct corner lengths and ornamentation.

## Mentoring previews

Hovering a mentoring button shows the target installation, effective operator level, current performance and the skill the mentor would unlock. Selected operators can be toggled off. Preview the level and skill loss before removal. At capacity all unselected buttons are disabled until a slot is released.

## Map score

The map has one looping instrumental, Grid Dispatch. Switching views pauses the outgoing score and resumes the other one. Each score loads only on first use. Both follow the music setting and tab visibility.

## Switches and buffer display

A lit key means the setting is active. An unlit key retains its label and highlights the rim on hover. Disabled keys are gray. Expose state through aria-pressed. This applies to binary automation rules, mentoring assignments, music and sound effects. The three-way buffer priority selector displays its current mode.

The Stabilizer has a ten-segment strip above its rank panel. Raise the strip as the badges grow on smaller screens. The controls show a continuous meter and whole units of charge and capacity.


## Journal variation

Each event type draws from a separate shuffled pool, with no consecutive repeats across cycles in a session. Coins and bolts have 16 incidents each. Full and partial paydays have eight variants each. The facility journal stores the variant number so changing the language preserves the incident.


[Design index](README.md)
