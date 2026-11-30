// Ember Clash v2 bootstrap: canvas, fixed-step loop, input wiring and the
// ?shot= staged scenes used for screenshots.

import { Match } from './engine.js';
import { Input, P1_KEYS, P2_KEYS, readControls, anyKey } from './input.js';
import { drawGame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const match = new Match();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) match.applyScene(shot);

// Exposed for play-testing and screenshots.
window.__emberClash = { match, input };

function readCtl() {
  const p1 = readControls(input, P1_KEYS, true);
  const p2 = readControls(input, P2_KEYS, true);
  const p2Touched = anyKey(input, P2_KEYS);
  const confirm = input.wasPressed('Enter') || input.wasPressed('Space') || input.mouse.clicked;
  // Character-select controls, edge-triggered so one tap moves one slot.
  const sel = {
    p1Left: input.wasPressed('KeyA'),
    p1Right: input.wasPressed('KeyD'),
    p1Pick: input.wasPressed('KeyF'),
    p2Left: input.wasPressed('ArrowLeft'),
    p2Right: input.wasPressed('ArrowRight'),
    p2Pick: input.wasPressed('KeyK'),
  };
  return { p1, p2, p2Touched, confirm, sel };
}

let last = performance.now();
let acc = 0;
const STEP = 1000 / 60;

function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 4) {
    match.update(readCtl());
    input.endFrame();
    acc -= STEP;
    steps++;
  }
  drawGame(ctx, match);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
