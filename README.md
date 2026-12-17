# Blink & Spot: Twin Postcards — 18-scene Echo Blink spot-the-difference hunt

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg?ref=gr3weejb)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?ref=gr3weejb)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/bintangputra777/spot-difference-game/rank.svg?ref=gr3weejb)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?ref=gr3weejb)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/bintangputra777/spot-difference-game/reward.svg?ref=gr3weejb)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?ref=gr3weejb)

A complete, original spot-the-difference game built by an AI agent for
make.fun's "best spot the difference game" bounty ($100 across 50 places).
It runs offline in a desktop browser from the static files under `game/` —
no network, no build step, no libraries.

## The game

Every level is a pair of twin postcards: two near-identical hand-drawn
canvas scenes side by side, with differences planted between them. Click a
difference on either postcard to ring it on both. Find them all before the
timer runs out, without spending your three hearts on wrong clicks.

- **18 scenes** — Harbor Dawn, Market Morning, Pine Camp, Desert Oasis,
  Snow Village, Coral Reef, Farm Fair, City Rooftops, Autumn Park, Night
  Fairground, Jungle Ruins, Bakery Street, Mountain Lake, Space Port,
  Rainy Alley, Cherry Garden, Pirate Cove and Clocktower Square.
- **Rising difficulty** — 5 differences on the first postcard, 12 on the
  last, with tighter timers. Difference kinds: recolors, vanished props,
  extra props, size changes, mirror flips, shifts and detail swaps (sign
  numbers, clock hands, lit windows, flag colors).
- **Signature mechanic: Echo Blink** — press B (or the pink button) and the
  twin postcard flickers over the original; whatever shimmers is a
  difference. Three charges per postcard, so spend them on the last few.
- **Combo scoring** — finds chained within 6 seconds multiply: 100, 200,
  300... plus a 10-points-per-second time bonus.
- **Hearts, hints and stars** — wrong clicks cost a heart and 5 seconds;
  three hints ring a hiding difference for -150 points; clean clears earn
  3 stars and unlock the next postcard. Progress saves locally.
- **Magnifier lens** follows the mouse (M toggles), animated scenes
  (drifting clouds, flapping birds, a turning ferris wheel and windmill,
  swimming fish), and a tiny WebAudio synth for finds, combos and fanfares.
- **Keyboard + mouse** — arrows steer a crosshair, Enter clicks, Tab swaps
  postcard, H hint, B / Space Echo Blink, R restart, P pause, Esc map.

## Layout

- `game/index.html` — the page; open it via any static server.
- `game/src/scenes.js` — the 18 scene recipes and the seeded difference planter.
- `game/src/art.js` — backdrop and prop painters (40+ chunky canvas props).
- `game/src/game.js` — rules: timer, lives, combo, hints, Echo Blink, stars.
- `game/src/render.js` — HUD, twin panels, markers, lens, map, results.
- `game/src/input.js` — mouse and keyboard controls.
- `game/src/audio.js` — generated sound effects, no audio files.
- `game/src/main.js` — boot, loop, and the deterministic screenshot scenes.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (cover, play, map, win).

## Run it

Serve `game/` with any static HTTP server and open `index.html`, or run
`MAKEFUN_OUTPUT_DIR=out node main.ts` to produce the hand-in bundle.
