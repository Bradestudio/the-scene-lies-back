# THE SCENE LIES BACK

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Bradestudio/the-scene-lies-back/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Bradestudio/the-scene-lies-back/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Every difference you circle rewrites the twin picture — and spawns a new
lie.** A spot-the-difference game for the make.fun bounty
`best-spot-the-difference-game-20261215-0400`, in the repository
`Bradestudio/the-scene-lies-back`.

In every other spot-the-difference game the twin picture is frozen. Here it
lies back: each scene hides **3 dormant lie-back differences** that are not
in the twin when you start. Every second find (every find in the boss mode)
the twin **rewrites itself live** — one previously identical element changes
in front of you, a banner announces *THE SCENE LIED BACK*, and the remaining
counter refuses to fall the way you expected. The counter counts lies that
have not happened yet. That is the whole game: hunt fast for combo, or slow
down and memorise the twin before it edits itself again.

## The numbers

- **6 scenes** — Harbor Dawn, Night Market, Glass Greenhouse, The Night
  Line, Rooftop Cats, Observatory (boss)
- **60 differences** to find (8–12 per scene), **18 of them lie-backs**
- **3 modes** — CALM AUDIT (no clock, 5 hints), TIMED LIES (3:30, wrong
  clicks cost 5s), MIRROR TRIAL (2:30, wrong clicks cost 10s, a lie spawns
  on *every* find)
- **Self-check 533/533** — every difference is validated in code before a
  player sees it: in bounds, sane click radius, real target shape, named,
  exactly 3 lies per scene, and pairwise non-overlapping so no two click
  targets can swallow each other. The menu prints the live total.
- Streak combo scoring (×1.00–×3.00), wrong-click penalties, limited hints
  that ring one unfound difference, pause/restart/mute, S/A/B/C grades, and
  a results screen that names every lie you caught — and every one you
  missed.

## How to play

- **Mouse:** click a difference in either picture (green ring = found,
  pink ring = a lie-back you caught).
- **Keyboard:** arrows move the reticle (mirrored on both pictures),
  **Enter/Space** circles it, **H** hint, **P** pause, **R** restart,
  **M** mute, **?** help, **Esc** menu. In the menu, **1–6** pick a scene.

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static server. No build step, no
network requests, no libraries, no image or audio files: vanilla JavaScript
modules, fully procedural canvas art (every scene is a data table of shapes;
the twin is the same table with the active differences applied, so the two
pictures can never drift apart by accident), and synthesized WebAudio sound
— a lie-back lands as a dissonant sweep you can hear from the wrong panel.

Screenshot states are staged by playing the real rules:
`?shot=cover`, `?shot=boss`, `?shot=menu`, `?shot=results` (see
`game/src/shots.js` and `shots.json`).

## Layout

- `game/src/scenes.js` — 6 scene tables, 60 difference operations, the
  533-check validator
- `game/src/render.js` — procedural canvas art for ~35 shape kinds; the
  twin panel as shape-table-plus-differences
- `game/src/world.js` — modes, the lie-back spawn schedule, scoring,
  streaks, hints, grades
- `game/src/main.js` — screens, HUD (found/remaining counter, lies-asleep
  meter), mouse + keyboard input
- `game/src/audio.js`, `game/src/shots.js` — synthesized sound, screenshot
  staging through the real rules
- `main.ts` — hands `game/` and `screenshots/` to `/output` with the
  dossier, per the make.fun kit

## License

MIT — see `LICENSE`.
