# Ember Clash — Four Flames · Two-Player Fighting Game

[![best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ifulchina-ops/ember-clash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ifulchina-ops/ember-clash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Four fighters, one keyboard, three stages. Pick your fighter on the
character-select screen, build meter with hits, and spend a full meter on a
devastating super. First to 2 rounds wins; each round lasts 60 seconds.

## Fighters

| Fighter | Style | HP | Walk | Damage | Reach | Special |
|---|---|---|---|---|---|---|
| **Ember** | Balanced brawler | 100 | 3.4 | ×1.00 | ×1.00 | Ember Dash |
| **Frost** | Long-reach striker | 100 | 3.2 | ×1.00 | ×1.15 | Frost Lance |
| **Volt** | Fast speedster | 95 | 4.2 | ×0.90 | ×0.95 | Volt Rush |
| **Terra** | Slow heavy grappler | 120 | 2.8 | ×1.25 | ×1.05 | Terra Slam |

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). Press Enter to reach the select screen, choose with
A/D (P1) and ←/→ (P2), lock in with F (P1) / K (P2), then Enter to fight.
If P2 never picks, the CPU takes over after 5 seconds — or immediately when
P1 presses Enter. The select screen auto-starts after 10 seconds.

| | P1 | P2 |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (hold) | ↓ (hold) |
| Jab | F | K |
| Roundhouse kick | G | L |
| Special | H | ; |
| Air jab | F while jumping | K while jumping |

Blocking stops all but 1 chip damage. If P2 goes idle for 8 seconds mid-fight,
a CPU takes over so the fight never stalls. Press Enter after a match for a
rematch.

## Combos and super meter

- **Combos** — every consecutive hit adds +5% damage (up to +25% at a 5-hit
  combo). Getting hit resets your combo; the counter fades after 45 frames
  without a hit. A 2+ combo flashes a big "xN COMBO!" on screen.
- **Super meter** — landing hits fills your meter (+1.5× damage dealt),
  taking hits fills it slower (+0.8×), blocking adds a trickle. At 100 the
  meter glows gold: your next special becomes a **Super** — 22 damage, long
  reach, screen flash and a rising saw sweep.
- **CPU levels** — the idle-P2 CPU has three difficulties: easy (sluggish),
  normal, and hard (anti-air, blocks more, punishes whiffed specials and
  spends a full meter on super).

## Stages

Each match plays on a random stage: the **sunset dojo**, a **night rooftop**
under a moonlit skyline, or a **frozen shrine** with falling snow and ice
pillars. All three are drawn on canvas — no image assets.

## Moves

- **Jab** — fast, short reach, light damage. Safe to throw, easy to block.
- **Air jab** — a quick strike while jumping; the only move that works in air.
- **Roundhouse** — slower, longer reach, heavier damage and knockback.
- **Special** — a lunging strike with a per-fighter cooldown. Big damage, big
  recovery: whiff it and you are open.
- **Super** — full-meter special: 22 damage, 150 reach, heavy knockback.

Hits freeze the action for a few frames, heavy hits shake the screen, and a
KO plays in slow motion before the round banner.

## Files

- `game/index.html` — the page; loads the game as ES modules, no network.
- `game/main.js` — bootstrap, fixed-step loop, `?shot=` staged scenes.
- `game/engine.js` — select phase, rounds, timer, combos, meter, hit
  resolution, hitstop, KO slow-mo.
- `game/fighters.js` — 4 fighter defs, move table, physics, 3-level CPU.
- `game/render.js` — procedural fighter art, select screen, HUD, banners.
- `game/stage.js` — dojo / rooftop / shrine, drawn on canvas.
- `game/input.js` — keyboard + mouse, edge-triggered presses.
- `game/audio.js` — synthesised sound effects (WebAudio, no audio files).
- `main.ts` — the hand-in: copies `game/` + `screenshots/` to `/output` and
  writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the game (cover first by name).

All art, sound and names are original, drawn and synthesised in code.
