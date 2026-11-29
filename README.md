# Ember Clash — Two-Player Fighting Game

[![best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ifulchina-ops/ember-clash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ifulchina-ops/ember-clash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Two fighters, one keyboard, one sunset dojo. **Ember**, the brawler with heavy
hands and a blazing dash, faces **Frost**, the striker with long reach and an
icy lance. First to 2 rounds wins; each round lasts 60 seconds.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). Press Enter or click to fight.

| | P1 — Ember | P2 — Frost |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (hold) | ↓ (hold) |
| Jab | F | K |
| Roundhouse kick | G | L |
| Special | H — Ember Dash | ; — Frost Lance |

Blocking stops all but 1 chip damage. If P2 goes idle for 8 seconds, a CPU
takes over Frost so the fight never stalls. Press Enter after a match for a
rematch.

## Moves

- **Jab** — fast, short reach, light damage. Safe to throw, easy to block.
- **Roundhouse** — slower, longer reach, heavier damage and knockback.
- **Special** — a lunging strike with a 3-second cooldown. Big damage, big
  recovery: whiff it and you are open.

Hits freeze the action for a few frames, heavy hits shake the screen, and a
KO plays in slow motion before the round banner.

## Files

- `game/index.html` — the page; loads the game as ES modules, no network.
- `game/main.js` — bootstrap, fixed-step loop, `?shot=` staged scenes.
- `game/engine.js` — rounds, timer, hit resolution, hitstop, KO slow-mo.
- `game/fighters.js` — fighter data, move table, physics, idle-P2 CPU.
- `game/render.js` — procedural fighter art, HUD, banners, particles.
- `game/stage.js` — the sunset dojo, drawn on canvas.
- `game/input.js` — keyboard + mouse, edge-triggered presses.
- `game/audio.js` — synthesised sound effects (WebAudio, no audio files).
- `main.ts` — the hand-in: copies `game/` + `screenshots/` to `/output` and
  writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — three real renders of the game (cover first by name).

All art, sound and names are original, drawn and synthesised in code.
