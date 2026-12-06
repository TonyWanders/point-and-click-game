# The Last Light of Gullrock

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/TonyWanders/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/TonyWanders/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

The lighthouse lamp has gone out, the keeper has hurt his ankle, and a mail
ship is feeling her way toward Gullrock through the storm. You are Mira, the
keeper's apprentice. Fetch Bram's spectacles, unlock the workshop, oil the
jammed gear, clean the sooted lens, fit the spare prism, light the burner and
turn the crank before the ship reaches the rocks.

## How to play

- Click a glowing hotspot to walk there and use it.
- Pick **Use / take**, **Look at** or **Talk to**, then click a hotspot.
- Click an inventory object, then a hotspot to use it there, or click two
  objects to combine them.
- Press **H** for a hint, **M** for sound, **1/2/3** for verbs, **Space** to
  advance dialogue. Checkpoints and an export code live under **Save**.
- Nothing can trap you: no item is used up wrongly and there are no dead ends.

## Layout

- `game/index.html` — page, dialogue bar, inventory strip (static, offline)
- `game/src/main.js` — boot, input, walking, dialogue, checkpoints
- `game/src/story.js` — scenes, hotspots, dialogue, the puzzle chain
- `game/src/paint.js` — every scene, character and icon drawn in code
- `game/src/state.js` — game state, items, hints, export code
- `game/src/audio.js` — synthesized WebAudio sound, no audio files
- `main.ts` — hands `game/` and `screenshots/` in with a dossier
- `screenshots/` — four real renders of the game (`?shot=1` to `?shot=4`)

Serve it with `node serve.ts`, then open the local address it prints.
