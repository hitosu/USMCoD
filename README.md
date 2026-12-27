# Ultimate Super Mega Clicker of Doom

Object 001 is the first playable room. Start with the Monolith, sell 20 energy and hire the first operator. The goal is to sustain 1,500 E/s under automatic control.

## Play

Run the following command from the project root. No build step is required.

```sh
python -m http.server 8141 --bind 127.0.0.1
```

[Open the game](http://127.0.0.1:8141/) or use an [isolated test shift](http://127.0.0.1:8141/?test=sandbox). Use one tab per save. Progress is local to the browser origin. Export and import JSON through the logo menu. Hidden tabs continue production while running. Closed pages do not.

## GitHub Pages

In [Settings → Pages](https://github.com/hitosu/USMCoD/settings/pages), select **GitHub Actions** as the publishing source. Push to main or manually run [Publish USMCoD](https://github.com/hitosu/USMCoD/actions/workflows/pages.yml) on main. The workflow runs the Node tests and the saved balance replay before deploying the static game to [GitHub Pages](https://hitosu.github.io/USMCoD/). No personal key or token is required by the workflow.

Keep resource paths relative to the page or importing module. The artifact contains only index.html, assets, locales, src and styles. The hosted game uses separate browser storage. To move a local shift, export it from the logo menu and import it on the hosted site.

## Audio

Local play and GitHub Pages use the same committed MP3 files. Keep the matching lossless FLAC references in `sources/`, mirroring the paths under `assets/`. After changing audio, run `node scripts/encode-audio.mjs` locally with FFmpeg on PATH or set FFMPEG to the executable path. Commit both formats. The Pages workflow copies the ready-to-play files without encoding audio or publishing the references.

## Project guide

- [Game design](specs/README.md) covers the current rules and future direction.
- `src/` contains the UI and worker. `src/economy/` is shared with the simulator.
- `assets/` contains the current graphics, fonts, effects and score. Downsample large paintings once before packing the lossless WebP sheets. The renderer slices frames at their native size. See [sprite layout](specs/interface.md#sprite-layout).
- `locales/` supports English by default and optional Russian. `styles/` contains the responsive layout.
- `sim/` contains the balance runner, decision policies, search and replay fixture.
- `tests/` includes automated tests and the [late shift fixture](http://127.0.0.1:8141/tests/late-shift.html).

## Verify with Node 24

```sh
node --test tests/*.test.mjs
node sim.mjs --replay --guard
node sim.mjs --seeds 16 --guard
```

See [balance measurements](specs/balance.md) for the full search procedure. The load test projects one hour from current reserves. It cannot guarantee indefinite stability.
