// Match engine for Ember Clash v2 ("Four Flames"): character select, rounds,
// timer, hit resolution, combos, super meter, hitstop, KO slow-mo, particles,
// banners and the staged screenshot scenes.

import {
  createFighter, FIGHTER_DEFS, ROSTER, GROUND_Y, STAGE_LEFT, STAGE_RIGHT,
  applyHit, cpuThink, updateFighter,
} from './fighters.js';
import { Sfx } from './audio.js';

const ROUND_TIME = 60 * 60; // 60 seconds at 60 fps
const INTRO_LEN = 75;
const BANNER_LEN = 100;
const SELECT_LEN = 600; // select screen auto-starts after 10 seconds
export const STAGES = ['dojo', 'rooftop', 'shrine'];

const DEFAULT_OPTS = {
  roster: ROSTER,
  combos: true,
  meter: true,
  cpuLevel: 1,
  airAttacks: true,
  stage: 'random',
};

export class Match {
  constructor(opts) {
    this.opts = { ...DEFAULT_OPTS, ...(opts || {}) };
    this.sfx = new Sfx();
    this.frame = 0;
    this.particles = [];
    this.hitstop = 0;
    this.shake = 0;
    this.slowmo = 0;
    this.superFlash = 0;
    this.banner = null;
    this.bannerT = 0;
    this.phase = 'title';
    this.phaseT = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.winner = null;
    this.frozen = false;
    this.koPending = null;
    this.stageId = 'dojo';
    this.sel1 = 0;
    this.sel2 = 1;
    this.p1Picked = false;
    this.p2Picked = false;
    this.stats = { hits: 0, hitsP1: 0, hitsP2: 0, combos2plus: 0, maxCombo: 0, supers: 0, kos: 0, timeouts: 0 };
    this.p1 = createFighter(FIGHTER_DEFS[this.opts.roster[0]], 300, 1);
    this.p2 = createFighter(FIGHTER_DEFS[this.opts.roster[1]], 660, -1);
  }

  pickStage() {
    if (this.opts.stage === 'random') {
      this.stageId = STAGES[this.frame % STAGES.length];
    } else {
      this.stageId = this.opts.stage;
    }
  }

  resetFighters() {
    const d1 = FIGHTER_DEFS[this.opts.roster[this.sel1]];
    const d2 = FIGHTER_DEFS[this.opts.roster[this.sel2]];
    this.p1 = createFighter(d1, 300, 1);
    this.p2 = createFighter(d2, 660, -1);
    this.p2.ai = !!this.p2Cpu;
    this.p1.airAttacks = this.opts.airAttacks;
    this.p2.airAttacks = this.opts.airAttacks;
    this.p1.roundsWon = this.p1Rounds || 0;
    this.p2.roundsWon = this.p2Rounds || 0;
  }

  startMatch() {
    this.p2Cpu = this.p2.ai;
    this.pickStage();
    this.p1Rounds = 0;
    this.p2Rounds = 0;
    this.round = 1;
    this.winner = null;
    this.resetFighters();
    this.startRound();
  }

  startRound() {
    const w1 = this.p1Rounds || 0;
    const w2 = this.p2Rounds || 0;
    this.resetFighters();
    this.p1.roundsWon = w1;
    this.p2.roundsWon = w2;
    this.timer = ROUND_TIME;
    this.phase = 'intro';
    this.phaseT = 0;
    this.banner = { text: `ROUND ${this.round}`, sub: 'First to 2 rounds wins' };
    this.bannerT = 0;
    this.sfx.bell();
  }

  setBanner(text, sub) {
    this.banner = { text, sub: sub || '' };
    this.bannerT = 0;
  }

  // Deterministic staged scenes for screenshots (?shot=start|play|end|select).
  // The scene freezes gameplay so the render is stable.
  applyScene(shot) {
    if (shot === 'play') {
      this.phase = 'fight';
      this.round = 1;
      this.timer = 41 * 60;
      this.p1.x = 420; this.p1.hp = 78; this.p1.dispHp = 78;
      this.p2.x = 540; this.p2.hp = 64; this.p2.dispHp = 64;
      this.p1.attack = { key: 'jab', move: { startup: 4, active: 3, recovery: 9, reach: 66, damage: 4, hitstun: 13, hitstop: 3, knock: 3, lunge: 0, cooldown: 0 }, t: 5, hitDone: false };
      this.p1.state = 'attack'; this.p1.stateT = 5;
      this.p2.state = 'hit'; this.p2.stateT = 2; this.p2.stun = 13; this.p2.flash = 4;
      this.spawnSparks(498, 398, '#ffd166', 14);
      this.spawnSparks(498, 398, '#ff7b00', 8);
      this.frozen = true;
    } else if (shot === 'end') {
      this.phase = 'matchEnd';
      this.round = 2;
      this.p1.roundsWon = 2;
      this.p2.roundsWon = 0;
      this.p1.x = 430;
      this.p2.x = 600; this.p2.hp = 0; this.p2.dispHp = 0;
      this.p2.state = 'ko'; this.p2.stateT = 30;
      this.p1.state = 'win'; this.p1.stateT = 30;
      this.winner = this.p1;
      this.setBanner('K.O.!', 'EMBER WINS THE MATCH');
      this.spawnSparks(600, 430, '#ffd166', 18);
      this.spawnSparks(600, 430, '#ff7b00', 10);
      this.spawnSparks(430, 340, '#ffcf3f', 10);
      this.frozen = true;
    } else if (shot === 'select') {
      this.phase = 'select';
      this.phaseT = 0;
      this.sel1 = 0;
      this.sel2 = 2;
      this.p1Picked = false;
      this.p2Picked = false;
      this.p1 = createFighter(FIGHTER_DEFS[this.opts.roster[0]], 300, 1);
      this.p2 = createFighter(FIGHTER_DEFS[this.opts.roster[2]], 660, -1);
      this.frozen = true;
    } else {
      // 'start' and anything else: title screen.
      this.phase = 'title';
      this.p1.x = 300; this.p2.x = 660;
      this.frozen = true;
    }
  }

  spawnSparks(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.4;
      const sp = 2 + (i % 4);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
        life: 22 + (i % 10), maxLife: 30, color,
        size: 3 + (i % 4),
      });
    }
  }

  updateParticles() {
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  // One game step. `ctl` is {p1, p2, sel, confirm} control objects from input.js.
  update(ctl) {
    this.frame++;
    this.updateParticles();
    if (this.banner) this.bannerT++;
    if (this.shake > 0) this.shake--;
    if (this.superFlash > 0) this.superFlash--;
    if (this.frozen) return;
    if (this.hitstop > 0) { this.hitstop--; return; }

    const scale = this.slowmo > 0 ? 0.35 : 1;
    if (this.slowmo > 0) this.slowmo--;

    if (this.phase === 'title') {
      if (ctl.confirm) { this.sfx.ensure(); this.sfx.click(); this.phase = 'select'; this.phaseT = 0; this.sel1 = 0; this.sel2 = 1; this.p1Picked = false; this.p2Picked = false; }
      return;
    }
    if (this.phase === 'select') {
      this.phaseT++;
      const sel = ctl.sel || {};
      const n = this.opts.roster.length;
      if (sel.p1Left && !this.p1Picked) { this.sel1 = (this.sel1 - 1 + n) % n; this.sfx.click(); }
      if (sel.p1Right && !this.p1Picked) { this.sel1 = (this.sel1 + 1) % n; this.sfx.click(); }
      if (sel.p2Left && !this.p2Picked) { this.sel2 = (this.sel2 - 1 + n) % n; this.sfx.click(); }
      if (sel.p2Right && !this.p2Picked) { this.sel2 = (this.sel2 + 1) % n; this.sfx.click(); }
      if (sel.p1Pick) { this.p1Picked = true; this.sfx.click(); }
      if (sel.p2Pick) { this.p2Picked = true; this.sfx.click(); }
      // P2 CPU auto-picks after 5 seconds if the second player is idle.
      if (!this.p2Picked && this.phaseT > 300) {
        this.p2Picked = true;
        this.p2.ai = true;
      }
      if (ctl.confirm) {
        this.p1Picked = true;
        if (!this.p2Picked) { this.p2Picked = true; this.p2.ai = true; }
        this.sfx.click();
        this.startMatch();
        return;
      }
      if (this.phaseT >= SELECT_LEN) {
        this.p1Picked = true;
        if (!this.p2Picked) { this.p2Picked = true; this.p2.ai = true; }
        this.startMatch();
      }
      return;
    }
    if (this.phase === 'matchEnd') {
      if (ctl.confirm && this.phaseT > 40) { this.sfx.click(); this.phase = 'title'; this.phaseT = 0; this.banner = null; this.resetFighters(); }
      this.phaseT++;
      return;
    }
    if (this.phase === 'intro') {
      this.phaseT++;
      if (this.phaseT === 30) this.setBanner('FIGHT!', '');
      if (this.phaseT >= INTRO_LEN) { this.phase = 'fight'; this.banner = null; }
      return;
    }
    if (this.phase === 'roundEnd') {
      this.phaseT++;
      updateFighter(this.p1, this.p2, { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false });
      updateFighter(this.p2, this.p1, { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false });
      if (this.phaseT >= BANNER_LEN) {
        if (this.winner) {
          this.phase = 'matchEnd';
          this.phaseT = 0;
          this.setBanner(`${this.winner.name} WINS!`, 'Press Enter for rematch');
        } else {
          this.startRound();
        }
      }
      return;
    }

    // phase === 'fight'
    if (this.koPending) {
      // Let the KO land: slow-mo pause (slowmo drains at the top of
      // update), then the round ends.
      if (this.slowmo > 0) return;
      this.koPending.frames--;
      const idle = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
      updateFighter(this.p1, this.p2, idle);
      updateFighter(this.p2, this.p1, idle);
      if (this.koPending.frames <= 0) {
        const victor = this.koPending.victor;
        this.koPending = null;
        this.endRound(victor, true);
      }
      return;
    }
    this.timer--;
    // Idle P2 hands over to the CPU after 8 seconds without a P2 key.
    if (this.frame - this.p2.lastHumanInput > 480) this.p2.ai = true;
    if (ctl.p2Touched) { this.p2.ai = false; this.p2.lastHumanInput = this.frame; }
    // Decide BOTH sides' controls from pre-step positions, so the P2 CPU
    // gets no fresher information than P1's input.
    const p2ctl = this.p2.ai ? cpuThink(this.p2, this.p1, this.frame, this.opts.cpuLevel) : ctl.p2;
    updateFighter(this.p1, this.p2, ctl.p1);
    updateFighter(this.p2, this.p1, p2ctl);
    this.separate();
    // Resolve both directions' hits from the same pre-hit state, so a
    // simultaneous exchange trades instead of P1's hit always cancelling
    // P2's attack first (a systematic P1 edge in CPU-vs-CPU).
    const h1 = this.hitCheck(this.p1, this.p2);
    const h2 = this.hitCheck(this.p2, this.p1);
    if (h1) this.applyHitResult(h1);
    if (h2) this.applyHitResult(h2);

    if (this.timer <= 0) {
      this.endRoundByTime();
      return;
    }
    if (this.p1.hp <= 0 && this.p2.hp <= 0) {
      // Double KO: nobody takes the round.
      this.setBanner('DRAW', 'Double K.O. — no one takes the round');
      this.phase = 'roundEnd';
      this.phaseT = 0;
      this.winner = null;
      return;
    }
    if (this.p1.hp <= 0 || this.p2.hp <= 0) {
      const loser = this.p1.hp <= 0 ? this.p1 : this.p2;
      const victor = loser === this.p1 ? this.p2 : this.p1;
      this.koPending = { victor, frames: 30 };
    }
  }

  separate() {
    const min = 52;
    const dx = this.p2.x - this.p1.x;
    if (Math.abs(dx) < min && Math.abs(this.p1.y - this.p2.y) < 90) {
      const push = (min - Math.abs(dx)) / 2;
      const dir = dx >= 0 ? 1 : -1;
      this.p1.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, this.p1.x - dir * push));
      this.p2.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, this.p2.x + dir * push));
    }
  }

  // Pure hit test: does att's active attack connect with def right now?
  // Marks the attack spent and returns the hit data; applying is separate
  // so both directions resolve from the same pre-hit state (trades).
  hitCheck(att, def) {
    const a = att.attack;
    if (!a || a.hitDone) return null;
    const m = a.move;
    if (a.t < m.startup || a.t >= m.startup + m.active) return null;
    const dist = Math.abs(def.x - att.x);
    const vertical = Math.abs(def.y - att.y);
    if (dist > m.reach + def.w / 2 || vertical > 100) return null;
    a.hitDone = true;
    const blocked = def.blocking && def.onGround && def.facing === -att.facing;
    // Combo-scaled damage: +5% per combo hit, capped at +25%.
    const comboBonus = this.opts.combos ? 1 + 0.05 * Math.min(att.combo || 0, 5) : 1;
    const dmg = Math.round(m.damage * (att.dmgMul || 1) * comboBonus * 10) / 10;
    return { att, def, move: m, dmg, blocked };
  }

  applyHitResult(h) {
    const { att, def, move: m, dmg, blocked } = h;
    const scaled = { ...m, damage: dmg };
    const result = applyHit(def, scaled, att.facing, blocked);
    const cx = att.x + att.facing * (m.reach * 0.55);
    const cy = def.y - 78;
    if (result === 'block') {
      this.spawnSparks(cx, cy, '#9fd8ff', 8);
      this.sfx.block();
      this.hitstop = 2;
      if (this.opts.meter) {
        att.meter = Math.min(100, att.meter + 1);
        def.meter = Math.min(100, def.meter + 2);
      }
    } else {
      this.spawnSparks(cx, cy, '#ffd166', 12);
      this.spawnSparks(cx, cy, att.accent, 6);
      this.hitstop = m.hitstop;
      this.shake = m.key === 'special' || m.key === 'super' ? 7 : 4;
      if (m.key === 'kick') this.sfx.kick();
      else if (m.key === 'special') this.sfx.special();
      else if (m.key === 'super') { this.sfx.super(); this.superFlash = 12; }
      else this.sfx.punch();
      // Combo + meter bookkeeping.
      if (this.opts.combos) {
        att.combo = (att.combo || 0) + 1;
        att.comboT = 45;
        def.combo = 0;
        def.comboT = 0;
        if (att.combo >= 2) {
          this.stats.combos2plus++;
          this.sfx.combo();
        }
        if (att.combo > this.stats.maxCombo) this.stats.maxCombo = att.combo;
      }
      if (this.opts.meter) {
        att.meter = Math.min(100, att.meter + dmg * 1.5);
        def.meter = Math.min(100, def.meter + dmg * 0.8);
      }
      this.stats.hits++;
      if (att === this.p1) this.stats.hitsP1++;
      else this.stats.hitsP2++;
      if (m.key === 'super') this.stats.supers++;
      if (def.hp <= 0) {
        this.slowmo = 45;
        this.sfx.ko();
      }
    }
  }

  endRoundByTime() {
    this.stats.timeouts++;
    if (this.p1.hp === this.p2.hp) {
      this.setBanner('DRAW', 'No one takes the round');
      this.phase = 'roundEnd';
      this.phaseT = 0;
      this.winner = null;
      return;
    }
    const victor = this.p1.hp > this.p2.hp ? this.p1 : this.p2;
    this.endRound(victor, false);
  }

  endRound(victor, byKo) {
    if (byKo) this.stats.kos++;
    victor.roundsWon++;
    if (victor === this.p1) this.p1Rounds = victor.roundsWon;
    else this.p2Rounds = victor.roundsWon;
    this.setBanner(byKo ? 'K.O.!' : 'TIME!', `${victor.name} takes round ${this.round}`);
    this.phase = 'roundEnd';
    this.phaseT = 0;
    if (victor.roundsWon >= 2) {
      this.winner = victor;
      this.round++;
    } else {
      this.winner = null;
      this.round++;
    }
  }
}
