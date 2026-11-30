// All drawing for Ember Clash v2: stage, fighters, particles, HUD, banners,
// title screen and the character-select screen. Fighters are procedural
// vector art — distinct silhouettes and colours, no image assets.

import { drawStage } from './stage.js';
import { GROUND_Y, FIGHTER_DEFS } from './fighters.js';

export function drawGame(ctx, match) {
  ctx.save();
  if (match.shake > 0) {
    ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  }
  drawStage(ctx, match.frame, match.stageId);
  if (match.phase !== 'select') {
    drawShadow(ctx, match.p1);
    drawShadow(ctx, match.p2);
    drawFighter(ctx, match.p1, match.frame);
    drawFighter(ctx, match.p2, match.frame);
  }
  drawParticles(ctx, match.particles);
  ctx.restore();

  // Super flash overlay.
  if (match.superFlash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.5, match.superFlash / 24);
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(0, 0, 960, 540);
    ctx.restore();
  }

  if (match.phase !== 'title' && match.phase !== 'select') drawHud(ctx, match);
  if (match.banner) drawBanner(ctx, match);
  if (match.phase === 'title') drawTitle(ctx, match);
  if (match.phase === 'select') drawSelect(ctx, match);
  if (match.phase === 'matchEnd' && match.winner) drawMatchEnd(ctx, match);
}

function drawShadow(ctx, f) {
  const w = f.state === 'ko' ? 52 : 34;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 8, w, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draw one fighter. Local space: feet at (0,0), up is -y, facing right;
// the caller flips by f.facing.
function drawFighter(ctx, f, frame) {
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'ko') {
    // Lying flat, head toward the attacker.
    ctx.translate(0, -14);
    ctx.rotate(f.facing > 0 ? -0.12 : 0.12);
    ctx.scale(f.facing, 1);
    body(ctx, f, 'ko');
    ctx.restore();
    return;
  }
  ctx.scale(f.facing, 1);
  const bob = f.state === 'idle' ? Math.sin(frame / 18 + (f.id === 'ember' ? 0 : 2)) * 2 : 0;
  ctx.translate(0, bob);
  const lean = f.state === 'hit' ? -0.16 : f.state === 'attack' && f.attack && f.attack.key === 'kick' ? 0.12 : 0;
  ctx.rotate(lean);
  body(ctx, f, poseOf(f));
  ctx.restore();

  // Hit flash overlay.
  if (f.flash > 0) {
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(f.x, f.y - 56, 30, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function poseOf(f) {
  if (f.state === 'block' || f.state === 'blockstun') return 'block';
  if (f.state === 'hit') return 'hit';
  if (f.state === 'win') return 'win';
  if (f.state === 'jump') return 'jump';
  if (f.state === 'walk') return 'walk';
  if (f.attack) return f.attack.key === 'super' ? 'special' : f.attack.key === 'airjab' ? 'jab' : f.attack.key;
  return 'idle';
}

// The body in local space, facing right. Poses: idle, walk, jump, jab, kick,
// special, block, hit, win, ko.
function body(ctx, f, pose) {
  const skin = f.skin, gi = f.gi, dark = f.giDark, trim = f.trim, pants = f.pants;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(20,8,4,0.6)';

  if (pose === 'ko') {
    // Lying: torso horizontal, head to the right.
    ctx.fillStyle = pants;
    rr(ctx, -46, -16, 34, 16, 7); ctx.fill(); ctx.stroke();
    rr(ctx, -14, -16, 30, 16, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gi;
    rr(ctx, -6, -26, 46, 24, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(52, -14, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // X eyes.
    ctx.strokeStyle = '#201008';
    ctx.beginPath();
    ctx.moveTo(47, -18); ctx.lineTo(53, -12); ctx.moveTo(53, -18); ctx.lineTo(47, -12);
    ctx.stroke();
    return;
  }

  const legSwing = pose === 'walk' ? 7 : 0;
  const crouch = pose === 'block' ? 6 : 0;

  // Legs.
  ctx.fillStyle = pants;
  rr(ctx, -16 + legSwing, -52 + crouch, 13, 52 - crouch, 5); ctx.fill(); ctx.stroke();
  rr(ctx, 4 - legSwing, -52 + crouch, 13, 52 - crouch, 5); ctx.fill(); ctx.stroke();
  // Feet.
  ctx.fillStyle = dark;
  rr(ctx, -18 + legSwing, -8, 17, 8, 3); ctx.fill();
  rr(ctx, 2 - legSwing, -8, 17, 8, 3); ctx.fill();

  // Torso (gi top).
  ctx.fillStyle = gi;
  rr(ctx, -17, -104 + crouch, 36, 56, 9); ctx.fill(); ctx.stroke();
  // Belt / sash.
  ctx.fillStyle = trim;
  ctx.fillRect(-17, -56 + crouch, 36, 7);
  // Gi shading.
  ctx.fillStyle = dark;
  ctx.fillRect(-17, -104 + crouch, 5, 56);

  // Head.
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(3, -120 + crouch, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Eyes (determined, looking forward).
  ctx.fillStyle = '#1c0f08';
  ctx.beginPath(); ctx.arc(9, -122 + crouch, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -122 + crouch, 1.4, 0, Math.PI * 2); ctx.fill();

  // Hair / crest — the silhouette difference.
  if (f.id === 'ember') {
    ctx.fillStyle = f.hair;
    ctx.beginPath();
    ctx.moveTo(-12, -128 + crouch);
    ctx.lineTo(-4, -146 + crouch);
    ctx.lineTo(2, -132 + crouch);
    ctx.lineTo(9, -148 + crouch);
    ctx.lineTo(14, -130 + crouch);
    ctx.lineTo(18, -122 + crouch);
    ctx.lineTo(-10, -120 + crouch);
    ctx.closePath();
    ctx.fill();
  } else if (f.id === 'volt') {
    // Lightning mohawk: jagged yellow crest.
    ctx.fillStyle = f.hair;
    ctx.beginPath();
    ctx.moveTo(-12, -128 + crouch);
    ctx.lineTo(-8, -150 + crouch);
    ctx.lineTo(-2, -134 + crouch);
    ctx.lineTo(3, -152 + crouch);
    ctx.lineTo(8, -134 + crouch);
    ctx.lineTo(14, -150 + crouch);
    ctx.lineTo(17, -126 + crouch);
    ctx.lineTo(-10, -120 + crouch);
    ctx.closePath();
    ctx.fill();
  } else if (f.id === 'terra') {
    // Topknot with beads.
    ctx.fillStyle = f.hair;
    ctx.beginPath(); ctx.arc(2, -138 + crouch, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = trim;
    ctx.fillRect(-12, -130 + crouch, 30, 5);
    ctx.fillStyle = f.accent;
    ctx.beginPath(); ctx.arc(-10, -124 + crouch, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-4, -124 + crouch, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -124 + crouch, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    // Frost: topknot + headband with tails.
    ctx.fillStyle = f.hair;
    ctx.beginPath(); ctx.arc(2, -138 + crouch, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = trim;
    ctx.fillRect(-12, -130 + crouch, 30, 5);
    ctx.fillRect(-14, -130 + crouch, 4, 22);
    ctx.fillRect(-9, -130 + crouch, 4, 18);
  }

  // Arms by pose.
  ctx.fillStyle = gi;
  ctx.strokeStyle = 'rgba(20,8,4,0.6)';
  if (pose === 'jab') {
    // Rear arm guard, front arm extended.
    rr(ctx, -20, -96, 12, 26, 5); ctx.fill(); ctx.stroke();
    rr(ctx, 12, -98, 34, 11, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(48, -92, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (pose === 'kick') {
    // Front leg extended, arms back for balance.
    ctx.fillStyle = pants;
    rr(ctx, 8, -58, 46, 12, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark;
    rr(ctx, 50, -60, 14, 10, 3); ctx.fill();
    rr(ctx, -22, -96, 12, 26, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gi;
    rr(ctx, -6, -100, 24, 10, 5); ctx.fill(); ctx.stroke();
  } else if (pose === 'special') {
    // Both arms thrust forward, accent glow.
    ctx.fillStyle = f.accent;
    ctx.beginPath(); ctx.arc(16, -92, 10, 0, Math.PI * 2); ctx.fill();
    rr(ctx, 10, -100, 40, 11, 5); ctx.fillStyle = gi; ctx.fill(); ctx.stroke();
    rr(ctx, 8, -84, 34, 10, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(52, -94, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (pose === 'block') {
    // Forearms crossed in front.
    rr(ctx, 8, -102, 11, 40, 5); ctx.fill(); ctx.stroke();
    rr(ctx, 16, -98, 11, 34, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(13, -100, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (pose === 'hit') {
    // Arms flung up.
    rr(ctx, -24, -116, 11, 26, 5); ctx.fill(); ctx.stroke();
    rr(ctx, 12, -118, 11, 26, 5); ctx.fill(); ctx.stroke();
  } else if (pose === 'win') {
    // Both arms raised.
    rr(ctx, -22, -128, 11, 34, 5); ctx.fill(); ctx.stroke();
    rr(ctx, 12, -130, 11, 34, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(-17, -130, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(17, -132, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (pose === 'jump') {
    // Tucked legs, one arm up.
    rr(ctx, -20, -100, 12, 24, 5); ctx.fill(); ctx.stroke();
    rr(ctx, 10, -118, 11, 26, 5); ctx.fill(); ctx.stroke();
  } else {
    // Idle / walk guard.
    rr(ctx, -20, -96, 12, 26, 5); ctx.fill(); ctx.stroke();
    rr(ctx, 10, -96, 12, 26, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(15, -92, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    // 4-point star spark.
    const s = p.size;
    ctx.moveTo(p.x, p.y - s);
    ctx.lineTo(p.x + s * 0.35, p.y - s * 0.35);
    ctx.lineTo(p.x + s, p.y);
    ctx.lineTo(p.x + s * 0.35, p.y + s * 0.35);
    ctx.lineTo(p.x, p.y + s);
    ctx.lineTo(p.x - s * 0.35, p.y + s * 0.35);
    ctx.lineTo(p.x - s, p.y);
    ctx.lineTo(p.x - s * 0.35, p.y - s * 0.35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function healthBar(ctx, x, y, w, h, frac, ghostFrac, color, flip) {
  // Ghost (recent damage) trails behind the live bar.
  ctx.fillStyle = '#1c0b28';
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = '#ffe08a';
  const gw = Math.max(0, w * ghostFrac);
  if (flip) ctx.fillRect(x + w - gw, y + 2, gw, h - 4);
  else ctx.fillRect(x, y + 2, gw, h - 4);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#ffcf3f');
  ctx.fillStyle = grad;
  const bw = Math.max(0, w * frac);
  if (flip) ctx.fillRect(x + w - bw, y + 2, bw, h - 4);
  else ctx.fillRect(x, y + 2, bw, h - 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 6); ctx.stroke();
}

function meterBar(ctx, x, y, w, frac, flip, ready) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  rr(ctx, x, y, w, 8, 4); ctx.fill();
  const fill = Math.max(0, w * frac);
  ctx.fillStyle = ready ? '#ffd700' : '#ff9d00';
  if (flip) ctx.fillRect(x + w - fill, y + 1, fill, 6);
  else ctx.fillRect(x, y + 1, fill, 6);
  if (ready) {
    ctx.strokeStyle = '#fff3a0';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, 8, 4); ctx.stroke();
  }
}

function drawHud(ctx, match) {
  const { p1, p2 } = match;
  ctx.textBaseline = 'alphabetic';
  // Names — from the picked fighters, never hardcoded.
  ctx.font = 'bold 20px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(`P1 · ${p1.name}`, 40, 34);
  ctx.textAlign = 'right';
  ctx.fillText(`${p2.name} · P2`, 920, 34);
  // Health bars.
  healthBar(ctx, 40, 42, 380, 20, p1.hp / p1.maxHp, p1.dispHp / p1.maxHp, '#e23b1e', false);
  healthBar(ctx, 540, 42, 380, 20, p2.hp / p2.maxHp, p2.dispHp / p2.maxHp, '#2b6cb0', true);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffcf3f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(52 + i * 22, 76, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#ffcf3f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(908 - i * 22, 76, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Timer.
  const secs = Math.max(0, Math.ceil(match.timer / 60));
  ctx.fillStyle = '#1c0b28';
  ctx.beginPath(); ctx.arc(480, 56, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffcf3f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(secs), 480, 65);
  // Special cooldown meters.
  ctx.font = '11px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'left';
  ctx.fillText(p1.specialName.split(' ')[0].toUpperCase(), 40, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(78, 88, 120, 6);
  ctx.fillStyle = p1.specialCd <= 0 ? '#ff7b00' : '#ffb347';
  ctx.fillRect(78, 88, 120 * (1 - p1.specialCd / (p1.specialCdMax || 180)), 6);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8ff';
  ctx.fillText(p2.specialName.split(' ')[0].toUpperCase(), 920, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(762, 88, 120, 6);
  ctx.fillStyle = p2.specialCd <= 0 ? '#2b9be8' : '#7fc4e8';
  ctx.fillRect(762 + 120 * (p2.specialCd / (p2.specialCdMax || 180)), 88, 120 * (1 - p2.specialCd / (p2.specialCdMax || 180)), 6);
  // Super meter bars (gold glow at 100).
  ctx.font = 'bold 11px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffd700';
  ctx.textAlign = 'left';
  ctx.fillText('SUPER', 40, 116);
  meterBar(ctx, 78, 108, 120, (p1.meter || 0) / 100, false, p1.meter >= 100);
  ctx.textAlign = 'right';
  ctx.fillText('SUPER', 920, 116);
  meterBar(ctx, 762, 108, 120, (p2.meter || 0) / 100, true, p2.meter >= 100);
  // Combo counter — big text when a combo of 2+ is running.
  const comboF = p1.combo >= 2 ? p1 : p2.combo >= 2 ? p2 : null;
  if (comboF) {
    ctx.save();
    ctx.textAlign = comboF === p1 ? 'left' : 'right';
    const cx = comboF === p1 ? 60 : 900;
    ctx.font = 'bold 34px system-ui, Arial, sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(`x${comboF.combo} COMBO!`, cx + 3, 183);
    ctx.fillStyle = '#ffcf3f';
    ctx.fillText(`x${comboF.combo} COMBO!`, cx, 180);
    ctx.restore();
  }
  // Bottom control hints (faint).
  ctx.font = '12px system-ui, Arial, sans-serif';
  ctx.fillStyle = 'rgba(245,233,208,0.55)';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H special', 40, 528);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K jab · L kick · ; special', 920, 528);
}

function drawBanner(ctx, match) {
  if (!match.banner) return;
  const t = match.bannerT;
  const pop = t < 8 ? t / 8 : 1;
  ctx.save();
  ctx.translate(480, 220);
  ctx.scale(pop, pop);
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px system-ui, Arial, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(match.banner.text, 4, 6);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(match.banner.text, 0, 0);
  if (match.banner.sub) {
    ctx.font = 'bold 20px system-ui, Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(match.banner.sub, 0, 40);
  }
  ctx.restore();
}

function drawTitle(ctx, match) {
  ctx.fillStyle = 'rgba(16,6,32,0.55)';
  ctx.fillRect(0, 0, 960, 540);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ff7b00';
  ctx.fillText('EMBER', 480, 168);
  ctx.fillStyle = '#7fe7ff';
  ctx.fillText('CLASH', 480, 248);
  ctx.font = 'bold 22px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('FOUR FLAMES · TWO-PLAYER FIGHTING GAME', 480, 288);
  const blink = Math.sin(match.frame / 20) > -0.2;
  if (blink) {
    ctx.font = 'bold 24px system-ui, Arial, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('Press ENTER or click to FIGHT', 480, 340);
  }
  ctx.font = '15px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#cbb98f';
  ctx.fillText('4 fighters · combos · super meter · 3 stages', 480, 392);
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H special', 480, 416);
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K jab · L kick · ; special', 480, 440);
  ctx.fillText('First to 2 rounds wins · 60 second rounds · P2 CPU takes over if idle', 480, 466);
}

function drawSelect(ctx, match) {
  ctx.fillStyle = 'rgba(16,6,32,0.72)';
  ctx.fillRect(0, 0, 960, 540);
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('CHOOSE YOUR FIGHTER', 480, 90);
  const roster = match.opts.roster;
  const cardW = 200, cardH = 260, gap = 20;
  const totalW = roster.length * cardW + (roster.length - 1) * gap;
  const x0 = (960 - totalW) / 2;
  roster.forEach((id, i) => {
    const def = FIGHTER_DEFS[id];
    const x = x0 + i * (cardW + gap);
    const y = 130;
    const isP1 = match.sel1 === i;
    const isP2 = match.sel2 === i;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    rr(ctx, x, y, cardW, cardH, 12); ctx.fill();
    ctx.strokeStyle = isP1 || isP2 ? def.accent : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = isP1 || isP2 ? 4 : 2;
    rr(ctx, x, y, cardW, cardH, 12); ctx.stroke();
    // Fighter portrait: gi block + head.
    ctx.fillStyle = def.gi;
    rr(ctx, x + 70, y + 40, 60, 70, 10); ctx.fill();
    ctx.fillStyle = def.skin;
    ctx.beginPath(); ctx.arc(x + 100, y + 28, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.hair;
    ctx.beginPath(); ctx.arc(x + 100, y + 12, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, Arial, sans-serif';
    ctx.fillText(def.name, x + cardW / 2, y + 150);
    ctx.font = '13px system-ui, Arial, sans-serif';
    ctx.fillStyle = '#cbb98f';
    ctx.fillText(def.specialName, x + cardW / 2, y + 176);
    ctx.font = '12px system-ui, Arial, sans-serif';
    wrapText(ctx, def.desc, x + cardW / 2, y + 198, cardW - 24, 16);
    ctx.font = 'bold 12px system-ui, Arial, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`HP ${def.hp} · SPD ${def.walk}`, x + cardW / 2, y + 240);
    if (isP1) {
      ctx.fillStyle = '#ff7b00';
      ctx.font = 'bold 18px system-ui, Arial, sans-serif';
      ctx.fillText('▼ P1', x + cardW / 2, y - 12);
    }
    if (isP2) {
      ctx.fillStyle = '#7fe7ff';
      ctx.font = 'bold 18px system-ui, Arial, sans-serif';
      ctx.fillText('▼ P2', x + cardW / 2, y + cardH + 26);
    }
  });
  ctx.font = 'bold 20px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  const blink = Math.sin(match.frame / 20) > -0.2;
  if (blink) ctx.fillText('ENTER to fight — P2 CPU if idle', 480, 470);
  ctx.font = '14px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#cbb98f';
  ctx.fillText('P1: A/D choose · F lock in      P2: ←/→ choose · K lock in', 480, 500);
}

function wrapText(ctx, text, cx, y, maxW, lh) {
  const words = text.split(' ');
  const lines = [''];
  for (const w of words) {
    const test = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
    if (ctx.measureText(test).width > maxW && lines[lines.length - 1]) lines.push(w);
    else lines[lines.length - 1] = test;
  }
  lines.forEach((line, i) => ctx.fillText(line, cx, y + i * lh));
}

function drawMatchEnd(ctx, match) {
  ctx.fillStyle = 'rgba(16,6,32,0.45)';
  ctx.fillRect(0, 0, 960, 540);
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`${match.winner.name} WINS!`, 480, 200);
  ctx.font = 'bold 20px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Press ENTER or click for rematch', 480, 244);
}
