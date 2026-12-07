# The Lantern Room

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yogigill31/lantern-room/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yogigill31/lantern-room/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click mystery built for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
($100, 50 places paid). Wren the archivist is locked in the Keeper's
study as a storm rolls in over the lighthouse cliff. Find the way out.

## Play

Serve `game/` with any static server — no build step, no network requests:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` straight from disk in desktop Chrome.

- **Mouse** — hover a sparkling hotspot to see its name, click to use it
- **Keys 1–4** — jump to the key, the drawer, the lamp, the door

## The mystery

| Step | What happens |
| --- | --- |
| Take the Brass Key | Off the desk — warm from the lamp's glow |
| Open the Locked Drawer | The key fits; inside, a torn letter from the Keeper |
| Light the Oil Lamp | "The lamp wakes what the dark hides" — the door's keyhole glints |
| Open the Door | With the letter read and the lamp lit, the cliff path is open |

The room is one painted scene: a round window on the storm sea, the
lighthouse beam sweeping the dark, a desk, a bookshelf, a seascape, and
Wren — breathing, blinking, waiting for you to click. Every object,
line of dialogue and sound is original and procedural; nothing is copied
from another game.

## Screenshots

The three screenshots in `screenshots/` are real renders of this game's
own code, staged by `game/src/shots.js` through `?shot=start|play|end`
(see `shots.json`): the locked room, the lamp lit with both keepsakes in
hand, and the escape.

## Layout

- `main.ts` — the entrypoint: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `game/index.html` — page, canvas, status line
- `game/src/` — `config.js`, `random.js` (seeded RNG), `world.js` (rules), `input.js`, `render.js`, `shots.js`, `main.js`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
