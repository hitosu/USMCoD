# Interface and interaction

### Room view

- The header contains the institute logo, map access when available, charge and a segmented meter, a compact room-specific sell button, automatic E/s, shared coins and the statistics button at the far right. The logo opens language, independent sound and music switches, and progress reset.
- The room is the direct interaction surface. Click the cube or use Space to generate energy. From H2, holding the cube or Space repeats at four clicks per second. Click the Amplifier to vent, the Resonator to fire and the qualified seller to start a contract. A nearby gear or a short click on an assigned person opens the station panel. Escape closes the panel or cancels a gesture.
- **Equipment** shows status, working level, next upgrade, pause/resume and device controls. **Performance** explains output and modifiers. **Personnel** shows assigned people in rows, training, return controls and group training. Keep tabs close to the gear and scroll long content internally.
- **Actions** includes the full sale, available purchases, next access threshold and load test. Hide the purchase heading when nothing is available. **Personnel** puts hiring above a draggable Reserve grid and collapsible On duty list. **Upgrades** groups hardware and people into collapsible rows, with the current badge, icon, name, target rank and price. Include group training.
- The statistics overlay opens at Monolith H5. Each installation has a row, current level, operator portraits and ranks, E/s and coins/s, plus upgrade and group training controls. Names and biographies belong in tooltips. Include room totals and recent trend plots.
- Attribute baseline click energy to the cube, additive yield to the Amplifier and Capacitor and pulse gain to the Resonator. Support machines can show no direct output despite raising the total. Net automatic sales belong to the Auto-seller. Manual receipts follow stored energy sources, with the premium credited to the Battery. Separate pickups and prior charge. Spending does not reduce production totals.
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

## Sprite layout

Prepare art above display resolution and downsample it once for delivery. The room renderer reads lossless WebP at the same frame sizes as its canvas cache. Keep the floor and corridor at full resolution. Load crew sheets on first use and fetch equipment tiers and animation variants as they appear.

- Each crew sheet uses four columns and three rows of 72 px squares. Hand frames are 58 px, hats 96 px and assistant frames 176 px.
- Cooler, controller and stabilizer sheets have three columns of 192 px cells. The rows contain neutral, idle and working frames. Leave a clear outer pixel on every cell. Run `node tests/measure-machines.mjs` with FFmpeg to check the alpha edges.
- The Monolith and other equipment share three 192 px columns. The top row is 192 px high, the bottom row is 209 px and the middle row uses the remaining height for coil effects. Align to the bottom edge. Relay sheets have five columns and two rows of 192 px squares.

[Design index](README.md)
