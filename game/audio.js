// Synthesised sound effects for Ember Clash — WebAudio only, no audio files.

export class Sfx {
  constructor() {
    this.ctx = null;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) { /* audio unavailable: play silent */ }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  noise(dur, vol) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(g).connect(this.ctx.destination);
    src.start(t0);
  }

  punch() { this.noise(0.08, 0.22); this.tone(190, 0.08, 'square', 0.10, 110); }
  kick() { this.noise(0.12, 0.28); this.tone(120, 0.12, 'sine', 0.18, 70); }
  block() { this.tone(880, 0.05, 'square', 0.07); this.tone(1320, 0.04, 'square', 0.04); }
  special() { this.tone(280, 0.25, 'sawtooth', 0.10, 780); this.noise(0.18, 0.14); }
  super() { this.tone(140, 0.5, 'sawtooth', 0.14, 1400); this.noise(0.4, 0.25); this.tone(70, 0.5, 'sine', 0.22, 40); }
  combo() { this.tone(990, 0.06, 'square', 0.08); this.tone(1320, 0.06, 'square', 0.06); }
  ko() { this.noise(0.5, 0.35); this.tone(64, 0.5, 'sine', 0.28, 36); }
  bell() { this.tone(880, 0.4, 'sine', 0.12); this.tone(1318, 0.35, 'sine', 0.06); }
  click() { this.tone(620, 0.05, 'square', 0.07); }
}
