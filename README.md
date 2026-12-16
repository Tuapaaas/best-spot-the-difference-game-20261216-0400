# The Clockwork Conservatory

![genre](https://img.shields.io/badge/genre-spot--the--difference-2e7d5b)
![scenes](https://img.shields.io/badge/scenes-6%20rooms-d6b25e)
![differences](https://img.shields.io/badge/differences-55%20hidden-c95d8a)
![tech](https://img.shields.io/badge/tech-canvas%202D%20%C2%B7%20no%20libraries-3e6b7d)
![license](https://img.shields.io/badge/license-MIT-blue)
![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Tuapaaas/best-spot-the-difference-game-20261216-0400/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Tuapaaas/best-spot-the-difference-game-20261216-0400/reward.svg)

A spot-the-difference game set in a brass-and-glass conservatory where the
plants grow beside turning gears. Each of the six rooms is painted twice —
an original and an altered copy — and somewhere between the two pictures,
8 to 10 small lies are hiding: a bird that changed colour, a gear that lost
a tooth, a clock that jumped an hour, a snail facing the other way.

Find them all before the timer bar drains. Clicking either picture rings
the difference on both; a wrong click costs five seconds and breaks your
streak. Hints are limited and only breathe a blue ring around the general
area — the exact spot is still yours to find.

## Rooms

1. **Dawn Greenhouse** — 8 differences, a gentle warm-up among seedlings
2. **The Gear Gallery** — 9 differences among brass and steam
3. **Orchid Arcade** — 9 differences, petals and perfume bottles
4. **Observatory Dome** — 10 differences under the stars
5. **The Potting Shed** — 10 differences in very organised clutter
6. **Midnight Bloom** — 10 differences after dark, the hardest hunt

## How to play

- **Mouse:** click a difference in either picture to ring it on both.
- **Keyboard:** arrow keys or WASD steer the brass reticle (mirrored on
  both panels), **Enter/Space** marks, **H** spends a hint, **P** pauses,
  **R** restarts the room, **M** mutes, **Esc** returns to room select,
  **1–6** picks a room.
- Scoring: 100 points per find, +50 per streak step, plus 10 points per
  second left when the room is solved. Three stars for a fast solve.
- Sound is synthesized live with WebAudio — find chimes climb a pentatonic
  ladder with your streak. No audio files, no network, no libraries.

## Run it

Serve the `game/` folder with any static file server and open it in a
desktop browser:

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

Screenshot states are built in for capture: `?shot=cover`, `?shot=play`,
`?shot=level`, `?shot=end` render real mid-game states deterministically.

## Structure

| File | Job |
| --- | --- |
| `game/index.html` | page shell, one canvas |
| `game/style.css` | page frame styling |
| `game/src/scenes.js` | the six rooms: every object and hidden difference |
| `game/src/render.js` | glasshouse backdrop and one painter per object kind |
| `game/src/hud.js` | title bar, differences-left counter, timer, overlays |
| `game/src/audio.js` | synthesized WebAudio chimes, buzzes and arpeggios |
| `game/src/input.js` | mouse and keyboard, mapped to logical coordinates |
| `game/src/main.js` | state machine, marking, hints, particles, game loop |
| `main.ts` | hand-in program: copies `game/` + `screenshots/`, writes the dossier |
| `vendor/makefun-game.ts` | the kit's dossier library, unchanged |

Both panels are painted by the same code from the same object list, with
each difference applied as a small mutation (recolour, vanish, appear,
resize, turn, mirror, recount, retime) — so the pictures match exactly
except where a difference hides.

Built for the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/c/best-spot-the-difference-game-20261216-0400).
MIT licensed — see `LICENSE`.
