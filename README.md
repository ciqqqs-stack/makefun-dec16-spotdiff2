# The Clockwork Observatory — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ciqqqs-stack/makefun-dec16-spotdiff2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ciqqqs-stack/makefun-dec16-spotdiff2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two pictures, almost identical. They are lying. Ring every difference
before the clockwork runs down.

![The Clockwork Observatory mid-game: five differences ringed, five still hiding](screenshots/1-cover.jpg)

## The game

Three hand-drawn (in code) illustrated scenes, each hiding **12 differences** —
a moon that changes phase, a window gone dark, one extra owl, a repainted sign:

1. **Alpine Observatory Terrace** — dawn over a brass-and-teal dome, festoon
   bulbs, a telescope, an astronomer and one very unbothered cat.
2. **Reef Research Dome** — a glass dome on the sea floor, a diver, a
   treasure chest, and a turtle who may or may not visit.
3. **Autumn Bookshop Street** — leaf-fall on Clockwork Lane, a bicycle with
   flowers, a window cat and a tower clock that cannot be trusted.

Every run shuffles which differences are in play, so no two hunts are the same.

- **Click either picture** to mark a difference: a golden ring, a green check
  badge, sparkles and a score popup land on both panels at once, with a big
  **Remaining** counter always in view.
- **Combos pay more** (+100, +125, +150…); a wrong guess costs a heart and
  5 seconds. Clicking an already-ringed difference is free.
- **Hint** (H) pulses a blue dashed ring around something still hiding, −50.
- **Magnifying lens** (Z) gives a 2× view that follows your mouse.
- Three difficulties: **Cozy** (7 differences, 5:00, 5 hints),
  **Classic** (10, 3:30, 3 hearts), **Sharp Eye** (all 12, 3:00, 1 hint,
  tighter rings).
- Time and heart bonuses, 1–3 stars per scene, a running campaign score and
  a best-ever score kept locally.
- Full keyboard play: arrows aim, Tab switches picture, Enter marks,
  H hint, Z magnifier, P pause, R restart, M mute.
- All art is procedural canvas drawing and all sound — a music-box waltz,
  chimes, buzzes and a fanfare — is synthesised with WebAudio.
  No image or audio files, no network requests, no libraries.

## Run it

Serve `game/` with any static server and open it in desktop Chrome:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Screenshot states (the exact frames in `screenshots/`): `?shot=cover`,
`?shot=title`, `?shot=scene2`, `?shot=win`.

## Layout

- `game/index.html`, `game/style.css` — page and indigo-and-brass frame
- `game/game.js` — game state, input, markers, particles, screens
- `game/scenes.js` — the three illustrated scenes and their 36 differences
- `game/audio.js` — WebAudio music-box waltz and sound effects
- `main.ts` — make.fun hand-in: copies `game/` + `screenshots/` to `/output`
  (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json`
  via `vendor/makefun-game.ts`

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Original art, names, music and levels.
