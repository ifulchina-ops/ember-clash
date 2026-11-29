// Keyboard + mouse input for Ember Clash. Edge-triggered presses are consumed
// once per game step so a single tap never fires twice.

const PREVENT = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space',
]);

export class Input {
  constructor(canvas) {
    this.down = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false };
    window.addEventListener('keydown', (e) => {
      if (PREVENT.has(e.code)) e.preventDefault();
      if (!e.repeat) {
        this.down.add(e.code);
        this.pressed.add(e.code);
      }
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => { this.down.clear(); });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
      this.mouse.clicked = true;
    });
  }

  isDown(code) { return this.down.has(code); }

  wasPressed(code) {
    if (this.pressed.has(code)) { this.pressed.delete(code); return true; }
    return false;
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }
}

// Control maps: P1 on the left hand, P2 on the arrows.
export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', kick: 'KeyG', special: 'KeyH',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'KeyK', kick: 'KeyL', special: 'Semicolon',
};

export function readControls(input, keys, edge) {
  const held = (code) => input.isDown(code);
  const tap = (code) => (edge ? input.wasPressed(code) : input.isDown(code));
  return {
    left: held(keys.left),
    right: held(keys.right),
    jump: tap(keys.jump),
    block: held(keys.block),
    jab: tap(keys.jab),
    kick: tap(keys.kick),
    special: tap(keys.special),
  };
}

export function anyKey(input, keys) {
  return Object.values(keys).some((code) => input.isDown(code));
}
