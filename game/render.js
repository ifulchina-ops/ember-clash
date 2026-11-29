// All drawing for Ember Clash: stage, fighters, particles, HUD, banners,
// title screen. Fighters are procedural vector art — distinct silhouettes
// and colours, no image assets.

import { drawStage } from './stage.js';
import { GROUND_Y } from './fighters.js';

export function drawGame(ctx, match) {
  ctx.save();
  if (match.shake > 0) {
    ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  }
  drawStage(ctx, match.frame);
  drawShadow(ctx, match.p1);
  drawShadow(ctx, match.p2);
  drawFighter(ctx, match.p1, match.frame);
  drawFighter(ctx, match.p2, match.frame);
  drawParticles(ctx, match.particles);
  ctx.restore();

  if (match.phase !== 'title') drawHud(ctx, match);
  if (match.banner) drawBanner(ctx, match);
  if (match.phase === 'title') drawTitle(ctx, match);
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
  if (f.attack) return f.attack.key;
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

function drawHud(ctx, match) {
  const { p1, p2 } = match;
  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.font = 'bold 20px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText('P1 · EMBER', 40, 34);
  ctx.textAlign = 'right';
  ctx.fillText('FROST · P2', 920, 34);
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
  ctx.fillText('DASH', 40, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(78, 88, 120, 6);
  ctx.fillStyle = p1.specialCd <= 0 ? '#ff7b00' : '#ffb347';
  ctx.fillRect(78, 88, 120 * (1 - p1.specialCd / 180), 6);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8ff';
  ctx.fillText('LANCE', 920, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(762, 88, 120, 6);
  ctx.fillStyle = p2.specialCd <= 0 ? '#2b9be8' : '#7fc4e8';
  ctx.fillRect(762 + 120 * (p2.specialCd / 180), 88, 120 * (1 - p2.specialCd / 180), 6);
  // Bottom control hints (faint).
  ctx.font = '12px system-ui, Arial, sans-serif';
  ctx.fillStyle = 'rgba(245,233,208,0.55)';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H dash', 40, 528);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K jab · L kick · ; lance', 920, 528);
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
  ctx.fillText('TWO-PLAYER FIGHTING GAME', 480, 288);
  const blink = Math.sin(match.frame / 20) > -0.2;
  if (blink) {
    ctx.font = 'bold 24px system-ui, Arial, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('Press ENTER or click to FIGHT', 480, 340);
  }
  ctx.font = '15px system-ui, Arial, sans-serif';
  ctx.fillStyle = '#cbb98f';
  ctx.fillText('P1 Ember — A/D move · W jump · S block · F jab · G kick · H dash', 480, 392);
  ctx.fillText('P2 Frost — ←/→ move · ↑ jump · ↓ block · K jab · L kick · ; lance', 480, 416);
  ctx.fillText('First to 2 rounds wins · 60 second rounds · P2 CPU takes over if idle', 480, 446);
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
