# Spiritfall Clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/glen-felix/fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/glen-felix/fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

An original two-player fighting game for make.fun's "Make the best two-player
fighting game" bounty. Two guardian spirits duel on a floating sky-temple at
dusk: **Kira, the Ember Vixen** — fast, short-ranged, all rush — against
**Boro, the Basalt Warden** — slow, long-ranged, with a ground-shaking
Tremor Wave. Best of 3 rounds, 60 seconds a round.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` statically).
Everything runs offline from the files in `game/` — no build step, no network.

- **Player 1 (Kira):** A/D move · W jump · S block · F light · G heavy · H special
- **Player 2 (Boro):** ◀/▶ move · ▲ jump · ▼ block · K light · L heavy · ; special
- Enter starts and restarts a match · M mutes the sound

Each fighter has three attacks with distinct reach, speed and recovery;
blocking turns a blow into chip damage; clean hits freeze the action for a
few frames (hitstop) and heavy hits shake the screen. Sound is synthesized
with WebAudio — no audio files.

## Layout

- `game/` — the game: `index.html`, `styles.css`, and one-job modules in
  `game/src/` (config, moves, input, fighter, physics, effects, render, ui,
  audio, main).
- `screenshots/` — four real renders of the game running.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.

MIT licensed — see `LICENSE`.
