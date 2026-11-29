// Fighter definitions, move data, physics and the idle-P2 CPU for Ember Clash.
// A fighter is a plain object; the match engine owns rounds, hits and timers.

export const GROUND_Y = 470;
export const STAGE_LEFT = 40;
export const STAGE_RIGHT = 920;
export const WALK_SPEED = 3.4;
export const JUMP_VEL = -15;
export const GRAVITY = 0.8;

export const MOVES = {
  jab:     { key: 'jab',     name: 'Jab',        startup: 4,  active: 3,  recovery: 9,  reach: 66,  damage: 4,  hitstun: 13, hitstop: 3, knock: 3.0, lunge: 0,   cooldown: 0 },
  kick:    { key: 'kick',    name: 'Roundhouse', startup: 9,  active: 4,  recovery: 14, reach: 94,  damage: 7,  hitstun: 17, hitstop: 5, knock: 6.0, lunge: 1.5, cooldown: 0 },
  special: { key: 'special', name: 'Special',    startup: 10, active: 6,  recovery: 18, reach: 126, damage: 11, hitstun: 21, hitstop: 8, knock: 10.0, lunge: 9, cooldown: 180 },
};

export const FIGHTER_DEFS = {
  ember: {
    id: 'ember', name: 'EMBER', skin: '#f2c184', gi: '#d9381e', giDark: '#8f1f0e',
    trim: '#ffb347', pants: '#3a2a2a', hair: '#ff7b00', accent: '#ffcf3f',
    specialName: 'Ember Dash', desc: 'Brawler — heavy hands, blazing dash.',
  },
  frost: {
    id: 'frost', name: 'FROST', skin: '#f4e3c8', gi: '#2b6cb0', giDark: '#173f6b',
    trim: '#9fd8ff', pants: '#22303e', hair: '#dfe9f5', accent: '#7fe7ff',
    specialName: 'Frost Lance', desc: 'Striker — long reach, icy lance.',
  },
};

export function createFighter(def, x, facing) {
  return {
    ...def,
    x, y: GROUND_Y, vx: 0, vy: 0, w: 54, h: 112,
    facing, hp: 100, maxHp: 100, dispHp: 100,
    state: 'idle', stateT: 0,
    attack: null, specialCd: 0,
    roundsWon: 0, blocking: false, onGround: true,
    ai: false, aiT: 0, lastHumanInput: -9999,
    flash: 0, stun: 0,
  };
}

export function startAttack(f, key) {
  if (f.state === 'ko' || f.attack || !f.onGround) return false;
  const move = MOVES[key];
  if (!move) return false;
  if (key === 'special' && f.specialCd > 0) return false;
  f.attack = { key, move, t: 0, hitDone: false };
  f.state = 'attack';
  f.stateT = 0;
  if (key === 'special') f.specialCd = move.cooldown;
  return true;
}

// The engine calls this when a hit lands. `dir` is the attacker's facing
// (the direction the defender is knocked). Returns 'hit' or 'block'.
export function applyHit(def, move, dir, blocked) {
  if (blocked) {
    def.hp = Math.max(1, def.hp - 1);
    def.state = 'blockstun';
    def.stateT = 0;
    def.stun = 6;
    def.vx = dir * 1.2;
    def.flash = 2;
    return 'block';
  }
  def.hp = Math.max(0, def.hp - move.damage);
  def.vx = dir * move.knock;
  def.vy = 0;
  def.attack = null;
  def.blocking = false;
  if (def.hp <= 0) {
    def.state = 'ko';
    def.stateT = 0;
    def.vx = dir * 4;
  } else {
    def.state = 'hit';
    def.stateT = 0;
    def.stun = move.hitstun;
  }
  def.flash = 5;
  return 'hit';
}

// Idle-P2 CPU: walks in, strikes in range, blocks telegraphed attacks.
// Frame-based (no Math.random) so staged scenes stay deterministic.
export function cpuThink(f, foe, frame) {
  const out = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
  if (f.state !== 'idle' && f.state !== 'walk') return out;
  const dist = Math.abs(foe.x - f.x);
  const dir = foe.x > f.x ? 1 : -1;
  if (foe.attack && foe.attack.t < foe.attack.move.startup + 2 && dist < 150 && frame % 3 === 0) {
    out.block = true;
    return out;
  }
  if (dist > 110) {
    if (dir < 0) out.left = true; else out.right = true;
    if (frame % 97 === 0) out.jump = true;
  } else if (dist > 76) {
    if (frame % 5 < 3) { if (dir < 0) out.left = true; else out.right = true; }
    else out.kick = true;
  } else {
    const r = frame % 7;
    if (r === 0) out.jab = true;
    else if (r === 3) out.kick = true;
    else if (r === 5 && f.specialCd === 0) out.special = true;
    else if (r === 6) out.block = true;
  }
  return out;
}

// One physics + input step for a fighter. `ctl` is {left,right,jump,block,jab,kick,special}
// (human keys or cpuThink output). Hit resolution lives in the engine.
export function updateFighter(f, foe, ctl) {
  f.stateT++;
  if (f.flash > 0) f.flash--;
  if (f.specialCd > 0) f.specialCd--;
  // Health-bar ghost catches up to real HP.
  if (f.dispHp > f.hp) f.dispHp = Math.max(f.hp, f.dispHp - 0.6);
  else f.dispHp = f.hp;

  if (f.state === 'ko') {
    f.vx *= 0.86;
    f.x += f.vx;
    f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x));
    return;
  }
  if (f.state === 'hit' || f.state === 'blockstun') {
    f.vx *= 0.82;
    f.x += f.vx;
    if (f.stateT >= f.stun) { f.state = 'idle'; f.stateT = 0; }
    f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x));
    return;
  }

  // Attack in progress: advance it, lunge during active frames.
  if (f.attack) {
    const a = f.attack;
    a.t++;
    if (a.t >= a.move.startup && a.t < a.move.startup + a.move.active) {
      f.vx = f.facing * a.move.lunge;
    } else {
      f.vx *= 0.7;
    }
    f.x += f.vx;
    const total = a.move.startup + a.move.active + a.move.recovery;
    if (a.t >= total) { f.attack = null; f.state = 'idle'; f.stateT = 0; }
    f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x));
    return;
  }

  // Face the opponent while standing.
  if (f.onGround) f.facing = foe.x >= f.x ? 1 : -1;

  const speed = f.onGround ? WALK_SPEED : WALK_SPEED * 0.6;
  f.blocking = false;
  if (ctl.block && f.onGround) {
    f.blocking = true;
    f.state = 'block';
    f.vx *= 0.6;
  } else if (ctl.left || ctl.right) {
    const dir = ctl.left ? -1 : 1;
    f.vx = dir * speed;
    f.state = 'walk';
  } else {
    f.vx *= 0.7;
    if (Math.abs(f.vx) < 0.1) f.vx = 0;
    f.state = 'idle';
  }
  if (ctl.jump && f.onGround && !f.blocking) {
    f.vy = JUMP_VEL;
    f.onGround = false;
    f.state = 'jump';
  }
  if (!f.blocking) {
    if (ctl.jab) startAttack(f, 'jab');
    else if (ctl.kick) startAttack(f, 'kick');
    else if (ctl.special) startAttack(f, 'special');
  }

  // Gravity + ground.
  f.vy += GRAVITY;
  f.y += f.vy;
  f.x += f.vx;
  if (f.y >= GROUND_Y) {
    f.y = GROUND_Y;
    f.vy = 0;
    if (!f.onGround) { f.onGround = true; if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; } }
  } else {
    f.onGround = false;
  }
  f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x));
}
