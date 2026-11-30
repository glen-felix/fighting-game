# Spiritfall Clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/glen-felix/fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/glen-felix/fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

An original two-player fighting game for make.fun's "Make the best two-player
fighting game" bounty. Four guardian spirits duel at dusk — on a floating
sky-temple, or in the rain at a mountain shrine — and both players pick their
fighter and the arena on a character-select screen before the first bell:

- **Kira, the Ember Vixen** — fast, short-ranged, all rush. Wins up close.
- **Sable, the Thorn Duelist** — a fencer whose rapier thrust is the longest
  light poke in the game, with a dashing lunge that crosses the stage.
- **Vesper, the Dusk Herald** — a mid-range zoner whose glaive owns spear
  range and whose Gale Crescent crosses the whole stage at chest height.
- **Boro, the Basalt Warden** — slow, long-ranged, hits like a landslide,
  with a ground-shaking Tremor Wave that must be jumped or blocked.

Best of 3 rounds, 60 seconds a round. A single-player mode against a simple
CPU (approach, strike in range, sometimes block, jump in) is one key away.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` statically).
Everything runs offline from the files in `game/` — no build step, no network.

- **Player 1:** A/D move · W jump · S block/crouch · F light · G heavy · H special
- **Player 2:** ◀/▶ move · ▲ jump · ▼ block · K light · L heavy · ; special
- Enter starts a match and opens the select screen · C toggles the CPU
  opponent (and re-opens select after a match) · S switches the arena on the
  select screen · M mutes the sound

Each fighter has five attacks — light, heavy, special, a low sweep
(crouch + light) and an air attack (jump, then strike) — each with distinct
startup, reach and recovery; a combo counter tallies clean strings as they
land. Blocking turns a blow into chip damage — but a block begun within six
frames of the blow landing parries it outright: no damage at all, and the
attacker staggers, helpless, long enough to punish. Clean hits freeze the
action for a few frames (hitstop) and heavy hits shake the screen. Sound is
synthesized with WebAudio — no audio files.

## Layout

- `game/` — the game: `index.html`, `styles.css`, and one-job modules in
  `game/src/` (config, moves, input, fighter, physics, cpu, effects, render,
  ui, audio, main).
- `screenshots/` — four real renders of the game running.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.

MIT licensed — see `LICENSE`.
