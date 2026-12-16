# lantern-twins-spot-difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chuen4802-rgb/lantern-twins-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chuen4802-rgb/lantern-twins-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Lantern Twins** — a spot-the-difference stroll through six hand-painted scenes. Every scene is drawn twice, side by side: **The Original** and **The Twin**. They look identical at a glance, but eight small things have quietly changed — a lantern swapped colour, a gull flew off, the cat's scarf is wrong. Find all eight before the lanterns burn down.

Every picture is vector art drawn in code on a canvas. There are no image files, no web fonts and no network requests: the whole game runs offline in a desktop browser.

## How to play

- **Click** a difference in either picture. It gets ringed in gold on *both* pictures, named in the Found list, and the big counter between the panels ticks down.
- **Misclicks** cost points (and seconds on harder difficulties) and break your combo. Consecutive finds build a combo worth bonus points.
- **Hint** (button or `H`) makes a lantern glow pulse over the *region* of one remaining difference — never its exact spot.
- **Loupe** (button or `L`) magnifies the same spot on both pictures at once, so you can compare detail against detail.
- **Keyboard:** arrows or WASD move a crosshair (with a mirrored marker on the other panel), `Enter`/`Space` guesses, `Tab`/`Q`/`E` switches panels, `P` pauses, `R` restarts, `M` mutes, `Esc` backs out.
- Finish a scene to earn up to three stars, unlock the next scene, and save your best score. Progress is kept in `localStorage`.

### Difficulties

| Mode | Clock | Hints | Misclick |
| --- | --- | --- | --- |
| Relaxed | none | 5 | −15 points |
| Classic | 4:00 | 3 | −5 seconds |
| Sharp Eyes | 2:30 | 2 | −10 seconds |

## The six scenes

1. **Night Market Lane** — lanterns, steamer baskets and one very smug cat.
2. **Harbor at Dawn** — first light, gulls, and boats waking up.
3. **Greenhouse Café** — tea, cake and far too many houseplants.
4. **Snowy Village** — cocoa weather and one proud snowman.
5. **Desert Oasis at Dusk** — palms, tents and a resting camel.
6. **Coral Reef** — a turtle, a treasure chest, and bubbles everywhere.

Each scene hides exactly eight differences: things vanish, change colour, flip sides, shrink, or quietly change in number.

## Run it

Play locally (Node 22+, nothing to install):

```sh
node serve.ts          # then open http://localhost:8080
```

Or just open `game/index.html` in a browser.

Hand the entry in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json`.

## Layout

- `game/index.html` — the page; one canvas, no external assets.
- `game/src/art.js` — shared brushes: gradients, lanterns, cats, pines, steam…
- `game/src/scenes1.js`, `game/src/scenes2.js` — the six scenes, each drawn parametrically so the twin differs only at its eight listed spots.
- `game/src/main.js` — game flow, HUD, loupe, hints, combos, stars, input, screenshot states (`?shot=cover|play|late|win`).
- `game/src/audio.js` — synthesized WebAudio sound effects; no audio files.
- `main.ts` — hand-in program; `serve.ts` — tiny local static server.
- `screenshots/` — real renders of the game running in a browser.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
