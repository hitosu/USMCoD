# Interface and interaction

### Room view

Fit helmets to the head in each pose. On the gray-haired operator with glasses, keep the visor above the glasses and the bun visible while running, pointing and being carried.

- The header contains the institute logo, map access when available, charge and a segmented meter, a compact room-specific sell button, automatic E/s, shared coins and the statistics button at the far right. The logo opens language, independent sound and music switches, save export and import, and progress reset.
- The room is the direct interaction surface. Click the cube or use Space to generate energy. From H2, holding the cube or Space repeats at four clicks per second. Each working machine has a manual action listed under Floor interactions. The gear toggles the station panel. A short click on an assigned person opens the Personnel tab and scrolls their row into view. Escape closes the panel or cancels a gesture.
- **Equipment** shows status, working level, next upgrade, pause/resume and device controls. **Performance** explains output and modifiers. **Personnel** shows assigned people in rows, training, return controls and group training. When a post is free, show one dashed drop target instead of a vacancy button. Keep it visible when opening Personnel and dragging an operator. Hide group training when no operator is assigned. When assignment closes the panel, discard its controls. Subsequent worker updates must skip equipment readouts while the panel is closed or showing the Monolith. Keep tabs fixed when switching pages and scroll long content internally. Where space permits, the Resonator and Cooler gears sit at the upper outer corners. Open their panels 6 px above the gear using the rendered panel height. On short screens use the available room height.
- **Actions** includes the full sale, available purchases, next access threshold and the load test after the handover briefing. Hide the purchase heading when nothing is available. **Personnel** puts hiring above a waiting room that adds a three-seat bench for each new row of recruits. Each seated operator has a visible rank, a tooltip and a draggable sprite. Below it is a collapsible On duty list. **Upgrades** groups hardware and people into collapsible rows, with the current badge, icon, name, target rank and price. Include group training.
- Room statistics become available inside the lab at Monolith H5. On the map the same icon opens a facility report with the same two charts, colors and numeric tooltips as the room. Keep up to 60 seconds of incoming energy and coin rates from the current map visit. Show inflow, outflow and balance per second for energy and coins. Subtract outflow from inflow before display rounding. Positive balances use a green plus, negative balances a red minus and zero a neutral color. Purchases, hiring and training do not count as automatic expenses. Consumption counts energy used by other rooms and excludes surplus sales. The map report does not poll room statistics.
- In the room report, each installation has a row, current level, operator portraits and ranks, E/s and coins/s, plus upgrade and group training controls. Names and biographies belong in tooltips. Include room totals and recent trend plots.
- Attribute baseline click energy to the cube, additive yield to the Amplifier, discharges to the Capacitor, extraction to the Extractor and pulse gain to the Resonator. Support machines can show no direct output despite raising the total. Net automatic sales belong to the Auto-seller. Manual receipts follow stored energy sources, with the premium credited to the Battery. Group floor pickups, skipped overtime rewards and prior charge separately. Keep gross sales in the chart. Deduct assigned staff payroll per second in the room total. The facility coin balance includes all wages exactly once, including Reserve. See [payroll rules](personnel.md).
- The footer opens a timestamped shift log of the latest 100 entries. Aggregate repeated automatic sale notices over 30 seconds. The facility has its own journal. On handover, show the standard animated KL-4RK banner above the map and record the message in the facility journal. Keep it open until dismissed or the player enters the lab. Suppress consecutive shift-resume entries. Skip a KL-4RK message if its topic or exact text already appears in the retained room history.
- Lead station tooltips with a complete sentence immediately below the name. Identify what changes, by how much and for how long. Follow with live state, staffing, bonuses, progression, manual action and remaining cooldown. End with the invention story, including on inactive devices. Use the same content in the room and the statistics overlay. For the Capacitor, show the discharge mode next to the full-charge forecast. Highlight automatic discharge in the upgrade to installed level 10. For the Resonator show the energy multiplier per Monolith click and pulse duration separately from charge and recovery. Use color-coded custom tooltips for purpose, current state, numerical contributions, exact amounts and upgrade comparisons. Hovering a linked row or gear highlights the corresponding installation. Highlight the person with a ring. A warning beside a floor operator marks a rank shortfall.

- In the Equipment tab, use cyan for ordinary values, green for gains and cooling power, and red for fees, multipliers below one and heat at or above 90%. Keep signs, compact suffixes and percentages with their values. Refresh the operating readout as production changes.
- During thermal shutdown, show the idle Amplifier with a cooling label. Keep the heat display above zero until recovery finishes. While heating, show 100% only when shutdown begins. Explain the zero-heat restart and current recovery rate in the tooltip. Keep manual venting available during recovery.
- A vacant post accepts an operator dragged from Personnel. Keep the vacancy clear of the previous operator's tooltip. Pressing Space to generate energy must not draw a focus outline around the room.

### Presentation and controls

Use a dark industrial pixel-art room with tiled flooring, hazard paint, warm wall lamps, exposed cables and a luminous central artifact. Avoid permanent occupancy squares under machinery. Keep level displays and indicators above cables in drawing order. Segment displays sit at equipment bases and above people. Small filled and empty squares show purchased posts only. Equipment has distinct idle and working frames. People walk, work and swing when lifted. Through level ten, silhouette and equipment detail convey progression alongside the changing badge color.

The UI resembles old laboratory equipment. Translucent plastic keys light from within, brighten on hover and lose illumination when disabled. Ledger tabs identify the active section. Use consistent left-aligned upgrade arrows and target levels, right-aligned coin prices, and avoid breaking a price across lines. The animated hand cursor belongs to the player. Keep it through drag, scrolling and overlays. Local fonts and downsampled sprite sheets preserve the style across machines.

Use the visible viewport for the header, play area and journal. On a normal laptop, fill most of the width. Center the game with side margins on extreme ultrawide windows. Extend floor and wall sections around the door instead of deforming the artwork. The logical floor is 1,200 × 800. At landscape phone sizes keep the sidebar alongside the room. In portrait stack it below the room. Compact the assistant, tabs, controls and spacing on small screens. Scroll long lists inside the panel. The door, buttons and floor targets must remain aligned after resize.

### Audio, language and persistence

Manual clicks lead the mix. Vary pitch and level. Worker clicks are quieter. Operating machinery uses event sounds or a low continuous layer for sustained activity. Inactive equipment is silent. Quick pulls elicit a voice appropriate to the employee. End the reaction on release. The soundtrack keeps a regular work rhythm with small phrase variations, restrained high frequencies and no intrusive solo.

Object 001 cycles **Overtime Approved**, **Night Shift Inventory** (clean edit) and **Coffee Relay**. The respective transition overlaps are 1.58, 1.43 and 2.84 seconds. Coffee Relay plays at 80% of the other tracks' gain. Future rooms should have distinct scores.

English is the default. Russian is selectable from the global menu. Localize controls, numeric labels, character names, biographies, lore, assistant dialogue and logs. Keep translated text short enough for the narrowest panel.

KL-4RK has speaking, pointing and idle poses. Clicking or tapping the portrait cycles through three brief reactions (surprise, reprimand, stamped approval) in the lab and on the map. Use “Click KL-4RK” for the English portrait tooltip and a matching invitation in Russian. The portrait is a separate keyboard-accessible button.

Play a short notification when each new briefing appears. During the animated map reveal, delay the cue by 1.05 seconds to match the banner fade. Cancel the delayed cue on dismissal or portrait interaction. Defer the first cue until audio is unlocked if necessary, and discard it if dismissed. Pair the three reactions with an electronic squeak, a double buzzer and a stamp click. Share one voice so a new cue replaces the previous one. Respect the effects switch and silent background tabs. Resume normal animation without dismissing the message, repeating its journal entry or changing the game state.

The first briefing asks for 20 E and mentions that the previous employee started the same way. Show KL-4RK in a dismissible banner spanning most of the room, opposite the relevant installation. Hide the banner during staff drags. Record each briefing with its speaker in the journal of the view where it appears. Remember dismissed topics. Rotate separate comments for individual training, team training, room training and combined upgrades. Preserve the trained name and personal level or group totals. Do not duplicate the same briefing after reload. Recognize both the legacy CL-4RK and current KL-4RK names when filtering saved journal entries. Keep all pickups clear of the banner, moving existing drops without resetting their lifetime. Introduce charging, sale, hiring, placement, buying, training, AI discovery, transfers, layered charging, extraction and load testing in context.

The game is a JavaScript web page with Canvas, DOM controls and a dedicated economy worker. Save locally for the current browser origin under `usmcod.room.shift`, on actions, periodically during play and on page hide. Use one active tab per save. The menu exports progress and tutorial history as JSON. Import validates the file and asks before replacing progress. Both journals clear on import. Restore a stable assignment after interrupted gestures. Hidden tabs stop drawing and settle elapsed production in batches while the page remains running. Closing the page does not grant offline income. Reset clears the shift, journals, outstanding sale notices and tutorial history.

## Startup and recovery

- Load an independent startup monitor before the game module. Record module readiness, each initial sprite sheet, save presence, the simulation request and first reply, the first completed frame and the first automatic economy update. Use the `[USMCoD]` prefix at console debug level. Page timings start at navigation. Worker timings start at initialization. Never log save contents.
- The simulation normally runs in a dedicated module worker. If initialization fails or no snapshot arrives within 4.5 seconds, terminate that worker before starting the same simulation locally through a MessageChannel. Reuse the original save. Never run two economies. Report a missing local response after six seconds.
- After window load, allow 12 seconds per startup stage for modules, graphics and initial state. Once the simulation starts, require both a completed frame and an automatic update within five seconds. Ignore elapsed time while hidden and restart the check on visibility. On timeout show the missing step and a reload button, and raise a console error. Close the warning if startup completes. Stop monitoring after success.
- Both locales use the same checks. Keep the sale hint for an empty battery separate from the low-reserve advice in the load test. Show working level once where equipment skill matches it. In an AI handoff, distinguish level changes from their effect on output, capacity or cost.

## Shift upgrades

Hold Shift over installation upgrades in the sidebar, station panel or statistics table to include training for all assigned operators up to the new level. The combined price includes all missing tuition steps. The button is disabled if the wallet cannot cover the total. One purchase applies both changes atomically. Releasing Shift or leaving the window restores hardware-only prices. Standalone training buttons are unaffected.

## Sprite layout

Prepare art above display resolution and downsample it once for delivery. The room renderer reads lossless WebP at the same frame sizes as its canvas cache. Keep the floor and corridor at full resolution. Load crew sheets on first use and fetch equipment tiers and animation variants as they appear.

- Each crew sheet uses four columns and three rows of 72 px squares. Hand frames are 58 px, hats 96 px and assistant frames 176 px.
- Cooler, Extractor and stabilizer sheets have three columns of 192 px cells. The rows contain neutral, idle and working frames. The center column contains the Kessler Extractor at each of ten tiers. Its piston lowers in idle frames and an amber discharge surrounds the raised diamond in working frames. Leave a clear outer pixel on every cell. Run `node tests/measure-machines.mjs` with FFmpeg to check the alpha edges.
- The Monolith and other equipment share three 192 px columns. The top row is 192 px high, the bottom row is 209 px and the middle row uses the remaining height for coil effects. Align to the bottom edge.

## Floor interactions

Clicking a working installation uses its local action. Hover shows the effect and the remaining and total click cooldown in tenths of a second. A shrinking amber strip below the machine badge indicates a blocked click. A retry flashes the strip red and plays a short descending rejection tone without resetting the timer. A Resonator recovering from a pulse can still accept charges until its cells are full. The cog still opens settings. A floor tap never toggles an automation rule.

| Installation | Manual effect | Cooldown |
|---|---|---|
| Extractor | Double output for 4 seconds | 15 s |
| Battery | Add 10% of current capacity, rounded down | 24 s |
| Amplifier | Remove ten percentage points of heat | None |
| Cooler | Prevent new heat for two seconds | 10 s |
| Resonator | Fire a ready pulse, otherwise add up to five charges | 3 s for charging |
| Auto-seller | Raise surplus revenue by 10% for three seconds, or eight at skill five | 30 s shared with contracts |
| Capacitor | Release stored layers, with a 50% bonus at ten | None |
| Stabilizer | Move stored energy into available buffer space | None |

Draw Amplifier heat and Resonator charge as live numbers inside the equipment artwork. Match the display to the tier and use the current charge limit of 100 or 200. Align headgear to each crew sprite and pose, including the carried pose.

The blue chip beside the installed level shows the autonomous working level. Handing a post to AI releases its operator immediately, reserving a place in Personnel until the operator walks through the door. Place the entire handoff group last in the Personnel tab, below training and the operator list. The handoff preview includes the loss of personal bonus and the change in working level.

The Auto-seller hover card quotes the current proceeds per 100 E including the fee, premiums, active contract and block payment. Follow the total with the sale trigger, current fee or premium, applicable bonuses and fee progression. Give the Battery premium its own line. Say that it raises the surplus sale price and is already included in the total. Show the operator premium and fixed payment per 100 E separately. Group click instructions with contract timing. End with the origin story, including when offline. The Auto-seller readout distinguishes the current sale multiplier, a ready contract, the active premium and the wait until the next contract. Explain that clicking the machine starts the contract from stage 1. At skill 5 the panel key shows the price bonus and its tooltip gives the duration. Its tooltip states only the 10% surplus revenue bonus and its eight-second duration, even during cooldown. Explain automatic triggers on the Performance tab.

## Next installation

Actions previews the next locked installation in base production order. The card shows its level-one sprite, name and peak base production against the unlock threshold. Hover for the first-level benefit, purchase price and unlock condition. Tap or use the keyboard to expand the same information inline. The Cooler can unlock early through venting. Hide the preview once all installations are unlocked.

## Overtime details

The dialog states that overtime is unpaid and shows the one-time coin reward for skipping. Cards show the boosted speed or interval and number of actions. The ring tracks remaining uses. Worker and station tooltips show the remaining count and warn that lifting or releasing the worker ends overtime.

Hover a card or hold it on touchscreens to see the installation name, changes, what consumes a use and how the bonus can be lost. The overtime dialog is centered on the room and kept inside the viewport. All three cards share the same rarity. Common, Rare, Epic and Legendary passes use steel, blue, purple and gold frames with distinct corner lengths and ornamentation.

## Amplifier staffing advice

On Amplifier purchase, compare available Monolith operators using live production. When Reserve is empty, suggest the best transfer only if it increases displayed output. Never recommend sacrificing active overtime. Identify the source and destination without naming a person. Show current E/s and the best attainable E/s before overheating.

## Map score

The map has one looping instrumental, Grid Dispatch. Switching views pauses the outgoing score and resumes the other one. Each score loads only on first use. Both follow the music setting and tab visibility.

## Switches and buffer display

A lit key means the setting is active. An unlit key retains its label and highlights the rim on hover. Disabled keys are gray. Expose state through aria-pressed. This applies to binary automation rules, music and sound effects. Use “Stabilizer buffer” in player-facing text, including short captions, forecasts and transfer previews. Explain how the Resonator pulse changes charging priority separately from the reserve draw order. The two-way reserve priority selector displays its current mode. Its tooltip states which reserve supplies a shortfall first and what a click will change. The charge action previews the transfer and remaining Battery charge, or explains why a transfer is unavailable.

In both languages, name the stat each operator changes in the station, training and AI handoff tooltips. The Extractor gains output, the Battery gains base capacity, and both the Amplifier and Cooler slow heat buildup. The Resonator recovers faster. The Auto-seller earns more per unit of surplus, the Capacitor gains more from its existing charge, and the Stabilizer holds more energy in its buffer. Distinguish a returning operator from a vacant post or paused Auto-seller.

Show the Monolith team milestones and add the four-clicks-per-second hold hint from installed level 2. Training previews list only newly unlocked abilities. The Cooler tooltip explains that stored cold absorbs extra heat. The Resonator bridge tooltip states the Battery deficit and charge required during a load test.

After onboarding, show the next level and hardware price on the Monolith, installation, gear, report and upgrade tooltips. Use the same compact coin format as the buttons for both prices, the training portion and the shortfall. Place the upgrade quote immediately before the origin story, or last when there is no story. When assigned operators need training, add the combined total in parentheses using the same quote as Shift-click. With Shift held, also show the training portion and headcount. Show the immediate effect of each upgrade. Show the fully staffed upgrade comparison only when the projected working level falls short of the new hardware level. In room statistics, show the operator’s name and current level together. Only show the rank breakdown when a modifier changes the level. The pulse button previews the next multiplier and duration, including every third extended pulse. The partial sale button explains eligibility for the full-charge premium. The load test tooltip states the one-hour forecast horizon.

Group installation actions into a single row of 46 px square illuminated keys with distinct icons, short localized captions and accessible names. Hover, keyboard focus or a 420 ms touch hold on a station key opens action-specific help. A touch hold must not activate the key. Use the same key style for AI handoff and for sound, music, download and load in Settings. Keep explicit labels for destructive confirmations and include costs and targets on paid actions.

The Capacitor and Stabilizer each have a ten-segment strip above its rank panel. Raise the strip as the badges grow on smaller screens. Show the Capacitor layer count and discharge yield in the controls. The Stabilizer also has a continuous meter with whole units of charge and capacity.


## Journal variation

Each event type draws from a separate shuffled pool, with no consecutive repeats across cycles in a session. Coins and bolts have 16 incidents each. Full and partial paydays have eight variants each. The facility journal stores the variant number so changing the language preserves the incident.


[Design index](README.md)
